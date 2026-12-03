import {
  ArgumentsHost,
  NotFoundException,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { BusinessRuleException } from '@/common/exceptions/business-rule.exception';
import { ResourceNotFoundException } from '@/common/exceptions/resource-not-found.exception';
import { StateConflictException } from '@/common/exceptions/state-conflict.exception';
import { ValidationException } from '@/common/exceptions/validation.exception';
import { HttpExceptionFilter } from '@/common/filters/http-exception.filter';

function createHost() {
  const json = jest.fn();
  const status = jest.fn().mockReturnValue({ json });
  const host = {
    switchToHttp: () => ({
      getRequest: () => ({ method: 'GET', url: '/api/v1/test' }),
      getResponse: () => ({ status }),
    }),
  } as unknown as ArgumentsHost;
  return { host, status, json };
}

function catchWith(exception: unknown) {
  const filter = new HttpExceptionFilter();
  jest.spyOn(filter['logger'], 'error').mockImplementation(() => undefined);
  const { host, status, json } = createHost();
  filter.catch(exception, host);
  return {
    status: status.mock.calls[0][0] as number,
    body: json.mock.calls[0][0] as Record<string, unknown>,
  };
}

function prismaError(code: string, meta?: Record<string, unknown>) {
  return new Prisma.PrismaClientKnownRequestError('db error', {
    code,
    clientVersion: 'test',
    meta,
  });
}

describe('HttpExceptionFilter', () => {
  it('devolve status, código e detalhes de uma exceção de negócio', () => {
    const { status, body } = catchWith(
      new ResourceNotFoundException('Pet', 42),
    );

    expect(status).toBe(404);
    expect(body).toMatchObject({
      statusCode: 404,
      code: 'RESOURCE_NOT_FOUND',
      message: 'Pet com id 42 não foi encontrado.',
      details: { resource: 'Pet', id: 42 },
      path: '/api/v1/test',
    });
    expect(typeof body.timestamp).toBe('string');
  });

  it.each([
    [new StateConflictException('HOTEL_FULL', 'Lotado'), 409, 'HOTEL_FULL'],
    [
      new BusinessRuleException('CHECK_IN_IN_PAST', 'Passado'),
      422,
      'CHECK_IN_IN_PAST',
    ],
  ])('mapeia %s para %i', (exception, expectedStatus, expectedCode) => {
    const { status, body } = catchWith(exception);
    expect(status).toBe(expectedStatus);
    expect(body.code).toBe(expectedCode);
  });

  it('inclui os erros por campo em falhas de validação', () => {
    const { status, body } = catchWith(
      new ValidationException([{ field: 'email', messages: ['inválido'] }]),
    );

    expect(status).toBe(400);
    expect(body).toMatchObject({
      code: 'VALIDATION_FAILED',
      errors: [{ field: 'email', messages: ['inválido'] }],
    });
  });

  it('dá código padrão às exceções HTTP do Nest', () => {
    expect(
      catchWith(new UnauthorizedException('Token inválido.')).body,
    ).toMatchObject({
      statusCode: 401,
      code: 'UNAUTHORIZED',
      message: 'Token inválido.',
    });
    expect(catchWith(new NotFoundException()).body).toMatchObject({
      statusCode: 404,
      code: 'ROUTE_NOT_FOUND',
    });
    expect(
      catchWith(new ServiceUnavailableException('Banco fora')).body,
    ).toMatchObject({
      statusCode: 503,
      code: 'SERVICE_UNAVAILABLE',
    });
  });

  it.each([
    ['P2002', { target: ['email'] }, 409, 'DUPLICATE_RESOURCE'],
    ['P2003', undefined, 409, 'REFERENTIAL_INTEGRITY'],
    ['P2025', undefined, 404, 'RESOURCE_NOT_FOUND'],
    ['P2034', undefined, 409, 'CONCURRENT_UPDATE'],
  ])(
    'converte o erro %s do Prisma em %i',
    (code, meta, expectedStatus, expectedCode) => {
      const { status, body } = catchWith(prismaError(code, meta));
      expect(status).toBe(expectedStatus);
      expect(body.code).toBe(expectedCode);
    },
  );

  it('informa os campos duplicados em violação de UNIQUE', () => {
    const { body } = catchWith(prismaError('P2002', { target: ['email'] }));
    expect(body.details).toEqual({ fields: ['email'] });
  });

  it('esconde detalhes de erros inesperados atrás de um 500 genérico', () => {
    const { status, body } = catchWith(new Error('segredo interno'));
    expect(status).toBe(500);
    expect(body.code).toBe('INTERNAL_ERROR');
    expect(JSON.stringify(body)).not.toContain('segredo interno');
  });
});
