'use client';

import { dashboardQueryKey } from './use-dashboard';
import { toast } from 'sonner';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { formatCurrencyBR } from '@/lib/format';
import type { DailyRatePayload } from '@/schemas/daily-rate';
import { dailyRatesService } from '@/services/daily-rates';
import { reservationsQueryKey } from './use-reservations';

export const dailyRatesQueryKey = ['daily-rates'] as const;

export function useCurrentDailyRate() {
  return useQuery({
    queryKey: [...dailyRatesQueryKey, 'current'],
    queryFn: ({ signal }) => dailyRatesService.current(signal),
  });
}

export function useCreateDailyRate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: DailyRatePayload) =>
      dailyRatesService.create(payload),
    // The availability shown in "Nova reserva" uses the current rate.
    onSuccess: (rate) => {
      toast.success(
        `Nova diária de ${formatCurrencyBR(rate.amount)} em vigor.`,
      );
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: dailyRatesQueryKey }),
        queryClient.invalidateQueries({ queryKey: reservationsQueryKey }),
        queryClient.invalidateQueries({ queryKey: dashboardQueryKey }),
      ]);
    },
  });
}
