import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '@/lib/apiClient';
import { ApiError } from '@/schemas/base';

function mockFetch(status: number, body?: unknown) {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(body === undefined ? null : JSON.stringify(body), {
      status,
    }),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function catchError(promise: Promise<unknown>) {
  return promise.then(
    () => {
      throw new Error('a requisição deveria falhar');
    },
    (error: unknown) => error as ApiError,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('apiClient', () => {
  it('chama o /api do próprio front e embrulha a resposta em data', async () => {
    const fetchMock = mockFetch(200, { id: '1' });

    await expect(apiClient.get('/owners/1')).resolves.toEqual({
      data: { id: '1' },
    });
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/owners/1',
      expect.objectContaining({ method: 'GET' }),
    );
  });

  it('monta a query string ignorando parâmetros vazios', async () => {
    const fetchMock = mockFetch(200, {});

    await apiClient.get('/owners', { page: 2, search: '', perPage: 25 });
    expect(fetchMock.mock.calls[0][0]).toBe('/api/owners?page=2&perPage=25');
  });

  it('transforma o corpo de erro da API em ApiError', async () => {
    mockFetch(409, {
      statusCode: 409,
      code: 'HOTEL_FULL',
      message: 'Não há canil livre.',
      path: '/api/v1/reservations',
      timestamp: '2026-12-03T00:00:00.000Z',
    });

    const error = await catchError(apiClient.post('/reservations', {}));
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 409, code: 'HOTEL_FULL' });
  });

  it('expõe os erros por campo', async () => {
    mockFetch(400, {
      statusCode: 400,
      code: 'VALIDATION_FAILED',
      message: 'Os dados enviados são inválidos.',
      errors: [{ field: 'email', messages: ['email inválido'] }],
      path: '/api/v1/auth/register',
      timestamp: '2026-12-03T00:00:00.000Z',
    });

    const error = await catchError(apiClient.post('/auth/register', {}));
    expect(error.fieldErrors).toEqual([
      { field: 'email', messages: ['email inválido'] },
    ]);
  });

  it('gera um erro genérico quando a resposta não segue o formato', async () => {
    mockFetch(502);

    const error = await catchError(apiClient.get('/owners'));
    expect(error).toMatchObject({ status: 502, code: 'UNEXPECTED_RESPONSE' });
  });
});
