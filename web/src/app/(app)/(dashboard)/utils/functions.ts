'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { Period } from '@/constants/period';
import { dashboardQueryKey } from '@/hooks/use-dashboard';
import { dashboardService } from '@/services/dashboard';
import { formatDateBR } from '@/lib/format';
import type { DashboardData, DateWindow } from '@/schemas/dashboard';

/** Change against the previous period, in percent; `null` when there is nothing to compare. */
export function variationOf(
  current: number,
  previous: number | null,
): number | null {
  if (previous === null || previous <= 0) return null;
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

const range = ({ from, to }: DateWindow) =>
  `${formatDateBR(from)} a ${formatDateBR(to)}`;

/** What "vs. período anterior" means, in dates, for the KPI tooltip. */
export function comparisonDetails(
  comparison: DashboardData['comparison'],
  hasStays = true,
) {
  if (!comparison.current.from) return null;
  if (!comparison.previous) {
    return {
      hint: 'Todo o período',
      title: 'Todo o período',
      lines: [
        hasStays
          ? `Desde ${formatDateBR(comparison.current.from)}, a primeira estadia, até hoje.`
          : 'Ainda não há estadias registradas.',
        'Sem período anterior para comparar.',
      ],
    };
  }
  return {
    hint: 'Sem estadias no período anterior',
    title: 'Comparação',
    lines: [
      `Período: ${range(comparison.current)}`,
      `Anterior: ${range(comparison.previous)}`,
    ],
  };
}
