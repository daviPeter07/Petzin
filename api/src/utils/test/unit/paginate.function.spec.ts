import { pageArgs, toPaginated } from '@/utils/functions/paginate.function';

describe('paginate', () => {
  it('converte página em skip/take', () => {
    expect(pageArgs({ page: 3, perPage: 10 })).toEqual({ skip: 20, take: 10 });
  });

  it('monta o meta com a última página arredondada para cima', () => {
    expect(toPaginated(['a'], 21, { page: 3, perPage: 10 }).meta).toEqual({
      currentPage: 3,
      lastPage: 3,
      perPage: 10,
      total: 21,
    });
  });

  it('lista vazia ainda tem uma página', () => {
    expect(toPaginated([], 0, { page: 1, perPage: 10 }).meta.lastPage).toBe(1);
  });
});
