export type PageRangeItem = number | 'ellipsis';

/** First, last and the pages around the current one: `1 … 4 5 6 … 12`. */
export function pageRange(
  currentPage: number,
  totalPages: number,
  siblings = 1,
): PageRangeItem[] {
  if (totalPages <= 1) return [1];

  const left = Math.max(2, currentPage - siblings);
  const right = Math.min(totalPages - 1, currentPage + siblings);
  const pages: PageRangeItem[] = [1];

  if (left > 2) pages.push('ellipsis');
  for (let page = left; page <= right; page++) pages.push(page);
  if (right < totalPages - 1) pages.push('ellipsis');
  pages.push(totalPages);

  return pages;
}

type ListState = {
  page: number;
  perPage: number;
  sort: string | null;
  order: 'asc' | 'desc' | null;
  filters: Record<string, string>;
};

/** Table state in the URL → query params of a listing (`page`, `perPage`, `sort`, `order`, filters). */
export function toListParams({
  page,
  perPage,
  sort,
  order,
  filters,
}: ListState) {
  return {
    page,
    perPage,
    ...(sort && order && { sort, order }),
    ...Object.fromEntries(Object.entries(filters).filter(([, value]) => value)),
  };
}
