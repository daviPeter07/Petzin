export const DEFAULT_PER_PAGE = 10;
export const SORT_ORDERS = ['asc', 'desc'] as const;
export type SortOrder = (typeof SORT_ORDERS)[number];

/** Value of a select filter that means "no filter"; Base UI's Select has no empty value. */
export const ALL_FILTER_VALUE = 'all';
export const FILTER_DEBOUNCE_MS = 300;
