export type PaginationMeta = {
  currentPage: number;
  lastPage: number;
  perPage: number;
  total: number;
};

export type Paginated<T> = { data: T[]; meta: PaginationMeta };

type PageRequest = { page: number; perPage: number };

export function pageArgs({ page, perPage }: PageRequest) {
  return { skip: (page - 1) * perPage, take: perPage };
}

export function toPaginated<T>(
  data: T[],
  total: number,
  { page, perPage }: PageRequest,
): Paginated<T> {
  return {
    data,
    meta: {
      currentPage: page,
      lastPage: Math.max(1, Math.ceil(total / perPage)),
      perPage,
      total,
    },
  };
}
