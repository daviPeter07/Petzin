import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiService } from '@/lib/apiService';

type Owner = { id: string; name: string };

class OwnerService extends ApiService<Owner> {
  constructor() {
    super({ basePath: '/owners' });
  }
}

const service = new OwnerService();

function mockFetch(status: number, body?: unknown) {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(body === undefined ? null : JSON.stringify(body), {
      status,
    }),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('ApiService', () => {
  it('lista no formato paginado { data, meta }', async () => {
    const page = {
      data: [{ id: '1', name: 'Carlos' }],
      meta: { currentPage: 2, lastPage: 3, perPage: 1, total: 3 },
    };
    const fetchMock = mockFetch(200, page);

    await expect(service.list({ page: 2, perPage: 1 })).resolves.toEqual(page);
    expect(fetchMock.mock.calls[0][0]).toBe('/api/owners?page=2&perPage=1');
  });

  it('atualiza com PATCH no recurso', async () => {
    const fetchMock = mockFetch(200, { id: '1', name: 'Carlos Almeida' });

    await service.update('1', { name: 'Carlos Almeida' });
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/owners/1',
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({ name: 'Carlos Almeida' }),
      }),
    );
  });

  it('remove com DELETE e aceita resposta vazia', async () => {
    const fetchMock = mockFetch(204);

    await expect(service.delete('1')).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/owners/1',
      expect.objectContaining({ method: 'DELETE' }),
    );
  });
});
