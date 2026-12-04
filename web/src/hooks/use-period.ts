'use client';

import { parseAsStringLiteral, useQueryState } from 'nuqs';
import { DEFAULT_PERIOD, PERIOD_VALUES } from '@/constants/period';

/** The period filter lives in the URL (`?period=7`), like the rest of a listing's state. */
export function usePeriod() {
  return useQueryState(
    'period',
    parseAsStringLiteral(PERIOD_VALUES)
      .withDefault(DEFAULT_PERIOD)
      .withOptions({ history: 'replace' }),
  );
}
