'use client';

import {
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from 'nuqs';
import { useMemo } from 'react';
import {
  DEFAULT_PER_PAGE,
  SORT_ORDERS,
  type SortOrder,
} from '@/constants/table';

const PAGING_PARSERS = {
  page: parseAsInteger.withDefault(1),
  perPage: parseAsInteger.withDefault(DEFAULT_PER_PAGE),
  sort: parseAsString,
  order: parseAsStringLiteral(SORT_ORDERS),
};

export type TableState = {
  page: number;
  perPage: number;
  sort: string | null;
  order: SortOrder | null;
  filters: Record<string, string>;
  hasActiveFilters: boolean;
  setPage: (page: number) => void;
  setSort: (sort: string, order: SortOrder) => void;
  clearSort: () => void;
  setFilter: (key: string, value: string) => void;
  clearFilters: () => void;
};

/** Page, sort and column filters of a listing, kept in the URL. `filterKeys` must be a constant. */
export function useTableState(filterKeys: readonly string[] = []): TableState {
  const filterParsers = useMemo(
    () =>
      Object.fromEntries(
        filterKeys.map((key) => [key, parseAsString.withDefault('')]),
      ),
    [filterKeys],
  );
  const [paging, setPaging] = useQueryStates(PAGING_PARSERS, {
    history: 'replace',
  });
  const [filters, setFilters] = useQueryStates(filterParsers, {
    history: 'replace',
  });

  return {
    ...paging,
    filters,
    hasActiveFilters: Object.values(filters).some(Boolean),
    setPage: (page) => void setPaging({ page }),
    setSort: (sort, order) => void setPaging({ sort, order, page: 1 }),
    clearSort: () => void setPaging({ sort: null, order: null, page: 1 }),
    setFilter: (key, value) => {
      void setFilters({ [key]: value || null });
      void setPaging({ page: 1 });
    },
    clearFilters: () => {
      void setFilters(Object.fromEntries(filterKeys.map((key) => [key, null])));
      void setPaging({ page: 1 });
    },
  };
}
