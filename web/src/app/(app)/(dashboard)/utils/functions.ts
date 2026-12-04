'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { Period } from '@/constants/period';
import { dashboardQueryKey } from '@/hooks/use-dashboard';
import { dashboardService } from '@/services/dashboard';

/** Change against the previous period, in percent; `null` when there is nothing to compare. */
export function variationOf(current: number, previous: number): number | null {
  if (previous <= 0) return null;
  return ((current - previous) / previous) * 100;
}

export function formatVariation(value: number): string {
  return `${new Intl.NumberFormat('pt-BR', {
    maximumFractionDigits: 1,
    signDisplay: 'exceptZero',
  }).format(value)}%`;
}

export function occupancyRate(occupancy: {
  occupied: number;
  free: number;
}): number {
  const capacity = occupancy.occupied + occupancy.free;
  return capacity === 0 ? 0 : Math.round((occupancy.occupied / capacity) * 100);
}

export function shareOf(value: number, total: number): number {
  return total === 0 ? 0 : Math.round((value / total) * 100);
}

export function useDashboard(period: Period) {
  return useQuery({
    queryKey: [...dashboardQueryKey, period],
    queryFn: ({ signal }) => dashboardService.overview(period, signal),
    placeholderData: keepPreviousData,
  });
}
