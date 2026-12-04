'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { dailyRatesQueryKey } from '@/hooks/use-daily-rates';
import type { TableState } from '@/hooks/use-table-state';
import type { DailyRatePayload } from '@/schemas/daily-rate';
import { dailyRatesService } from '@/services/daily-rates';
import { parseCurrencyInput } from '@/utils/form-fields';
import { toListParams } from '@/utils/table';
import type { DailyRateFormValues } from './types';

export function useDailyRateHistory(state: TableState) {
  const params = toListParams(state);
  return useQuery({
    queryKey: [...dailyRatesQueryKey, 'history', params],
    queryFn: ({ signal }) => dailyRatesService.history(params, signal),
    placeholderData: keepPreviousData,
  });
}

export function toDailyRatePayload(
  values: DailyRateFormValues,
): DailyRatePayload {
  return { amount: parseCurrencyInput(values.amount) };
}
