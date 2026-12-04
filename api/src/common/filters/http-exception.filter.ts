import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Request, Response } from 'express';
import { ERROR_CODES } from '@/utils/constants/error-codes.constants';
import {
  getPostgresErrorCode,
  getUniqueConstraintFields,
  isPrismaKnownError,
  POSTGRES_ERROR,
  PRISMA_ERROR,
} from '@/utils/helpers/prisma-error.helper';
import { ErrorResponseDto } from '@/common/dto/error-response.dto';
import { AppException } from '@/common/exceptions/app.exception';
import { ValidationException } from '@/common/exceptions/validation.exception';

type ErrorBody = Omit<ErrorResponseDto, 'path' | 'timestamp'>;

const CODE_BY_HTTP_STATUS: Partial<Record<number, string>> = {
  [HttpStatus.BAD_REQUEST]: ERROR_CODES.BAD_REQUEST,
  [HttpStatus.UNAUTHORIZED]: ERROR_CODES.UNAUTHORIZED,
  [HttpStatus.FORBIDDEN]: ERROR_CODES.FORBIDDEN,
  [HttpStatus.NOT_FOUND]: ERROR_CODES.ROUTE_NOT_FOUND,
  [HttpStatus.PAYLOAD_TOO_LARGE]: ERROR_CODES.PAYLOAD_TOO_LARGE,
};

const MESSAGE_BY_HTTP_STATUS: Partial<Record<number, string>> = {
  [HttpStatus.NOT_FOUND]: 'Rota não encontrada.',
  [HttpStatus.PAYLOAD_TOO_LARGE]:
    'O arquivo passa do tamanho máximo permitido.',
};

const INTERNAL_ERROR: ErrorBody = {
  statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
  code: ERROR_CODES.INTERNAL_ERROR,
  message: 'Erro inesperado. Tente novamente em instantes.',
};

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const context = host.switchToHttp();
    const request = context.getRequest<Request>();
    const response = context.getResponse<Response>();

    const body = this.toErrorBody(exception);

    if (body.statusCode >= 500) {
      this.logger.error(
        `${request.method} ${request.url} → ${body.statusCode}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    const payload: ErrorResponseDto = {
      ...body,
      path: request.url,
      timestamp: new Date().toISOString(),
    };

    response.status(body.statusCode).json(payload);
  }

  private toErrorBody(exception: unknown): ErrorBody {
    if (exception instanceof ValidationException) {
      return {
        statusCode: exception.getStatus(),
        code: exception.code,
        message: exception.message,
        errors: exception.errors,
      };
    }

    if (exception instanceof AppException) {
      return {
        statusCode: exception.getStatus(),
        code: exception.code,
        message: exception.message,
        ...(exception.details && { details: exception.details }),
      };
    }

    if (exception instanceof HttpException) {
      return this.fromHttpException(exception);
    }

    const postgresError = this.fromPostgresError(exception);
    if (postgresError) return postgresError;

    if (isPrismaKnownError(exception)) {
      return this.fromPrismaError(exception) ?? INTERNAL_ERROR;
    }

    return INTERNAL_ERROR;
  }

  private fromHttpException(exception: HttpException): ErrorBody {
    const statusCode = exception.getStatus();

    if (statusCode === Number(HttpStatus.SERVICE_UNAVAILABLE)) {
      return {
        statusCode,
        code: ERROR_CODES.SERVICE_UNAVAILABLE,
        message: exception.message,
      };
    }

    if (statusCode >= 500) {
      return { ...INTERNAL_ERROR, statusCode };
    }

    return {
      statusCode,
      code: CODE_BY_HTTP_STATUS[statusCode] ?? HttpStatus[statusCode],
      message: MESSAGE_BY_HTTP_STATUS[statusCode] ?? exception.message,
    };
  }

  // The application checks these rules first; reaching the database means a race or a bug.
  private fromPostgresError(exception: unknown): ErrorBody | undefined {
    switch (getPostgresErrorCode(exception)) {
      case POSTGRES_ERROR.EXCLUSION_VIOLATION:
        return {
          statusCode: HttpStatus.CONFLICT,
          code: ERROR_CODES.SCHEDULE_CONFLICT,
          message:
            'A agenda mudou enquanto a reserva era feita. Confira a disponibilidade e tente de novo.',
        };
      case POSTGRES_ERROR.CHECK_VIOLATION:
        return {
          statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
          code: ERROR_CODES.DATA_RULE_VIOLATION,
          message: 'Os dados ferem uma regra do hotel.',
        };
      case POSTGRES_ERROR.LOCK_NOT_AVAILABLE:
        return {
          statusCode: HttpStatus.CONFLICT,
          code: ERROR_CODES.SCHEDULE_BUSY,
          message:
            'A agenda está ocupada com outra reserva. Tente de novo em instantes.',
        };
      default:
        return undefined;
    }
  }

  private fromPrismaError(
    error: Prisma.PrismaClientKnownRequestError,
  ): ErrorBody | undefined {
    switch (error.code) {
      case PRISMA_ERROR.UNIQUE_CONSTRAINT: {
        const fields = getUniqueConstraintFields(error);
        return {
          statusCode: HttpStatus.CONFLICT,
          code: ERROR_CODES.DUPLICATE_RESOURCE,
          message: fields.length
            ? `Já existe um registro com o mesmo valor em: ${fields.join(', ')}.`
            : 'Já existe um registro com esses dados.',
          ...(fields.length && { details: { fields } }),
        };
      }
      case PRISMA_ERROR.RECORD_NOT_FOUND:
        return {
          statusCode: HttpStatus.NOT_FOUND,
          code: ERROR_CODES.RESOURCE_NOT_FOUND,
          message: 'O registro solicitado não foi encontrado.',
        };
      case PRISMA_ERROR.FOREIGN_KEY_CONSTRAINT:
        return {
          statusCode: HttpStatus.CONFLICT,
          code: ERROR_CODES.REFERENTIAL_INTEGRITY,
          message: 'A operação viola um relacionamento entre registros.',
        };
      case PRISMA_ERROR.TRANSACTION_CONFLICT:
        return {
          statusCode: HttpStatus.CONFLICT,
          code: ERROR_CODES.CONCURRENT_UPDATE,
          message:
            'Outra operação alterou os mesmos dados ao mesmo tempo. Tente novamente.',
        };
      default:
        return undefined;
    }
  }
}
