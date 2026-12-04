import { describe, expect, it } from 'vitest';
import { pageRange, toListParams } from '@/utils/table';

describe('pageRange', () => {
  it('mostra todas as páginas quando são poucas', () => {
    expect(pageRange(2, 4)).toEqual([1, 2, 3, 4]);
  });

  it('resume as páginas distantes com reticências', () => {
    expect(pageRange(6, 12)).toEqual([1, 'ellipsis', 5, 6, 7, 'ellipsis', 12]);
  });

  it('com uma página só, mostra só ela', () => {
    expect(pageRange(1, 1)).toEqual([1]);
  });
});

describe('toListParams', () => {
  it('leva página, ordem e só os filtros preenchidos', () => {
    expect(
      toListParams({
        page: 2,
        perPage: 10,
        sort: 'name',
        order: 'asc',
        filters: { search: 'rex', species: '' },
      }),
    ).toEqual({
      page: 2,
      perPage: 10,
      sort: 'name',
      order: 'asc',
      search: 'rex',
    });
  });

  it('sem direção, não manda a ordenação', () => {
    expect(
      toListParams({
        page: 1,
        perPage: 10,
        sort: 'name',
        order: null,
        filters: {},
      }),
    ).toEqual({ page: 1, perPage: 10 });
  });
});
