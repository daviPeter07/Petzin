'use client';

import { PeriodFilter } from '@/components/filters/period-filter';
import { FormAlert } from '@/components/form/form-alert';
import { PageHeader } from '@/components/layout/page-header';
import { DashboardKpiCards } from './dashboard-kpi-cards';
import { DashboardMonthlyChart } from './dashboard-monthly-chart';
import { DashboardOccupancyCard } from './dashboard-occupancy-card';
import { DashboardRevenueChart } from './dashboard-revenue-chart';
import { DashboardSpeciesCard } from './dashboard-species-card';
import { EMPTY_DASHBOARD } from '@/app/(app)/(dashboard)/utils/constants';
import { usePeriod } from '@/hooks/use-period';
import { cn } from '@/lib/utils';
import { periodLabel } from '@/utils/period';
import type { DashboardData } from '@/schemas/dashboard';

/** What the dashboard shows; `isRefreshing` dims it while another period loads. */
export function DashboardContent({
  data = EMPTY_DASHBOARD,
  isRefreshing = false,
  error,
}: {
  data?: DashboardData;
  isRefreshing?: boolean;
  error?: string;
}) {
  const [period] = usePeriod();

  return (
    <>
      <PageHeader
        title="Painel"
        description="Visão geral da hospedagem e do desempenho do hotel."
        actions={<PeriodFilter />}
        primaryAction={{
          href: '/reservations?action=create',
          label: 'Nova reserva',
        }}
      />

      <FormAlert message={error} />

      <div
        aria-busy={isRefreshing}
        className={cn(
          'flex flex-col gap-6 transition-opacity',
          isRefreshing && 'opacity-60',
        )}
      >
        <DashboardKpiCards data={data} />

        <div className="grid gap-4 lg:grid-cols-3">
          <DashboardRevenueChart
            points={data.revenueByDay}
            period={periodLabel(period)}
          />
          <DashboardOccupancyCard occupancy={data.occupancy} />
          <DashboardMonthlyChart months={data.reservationsByMonth} />
          <DashboardSpeciesCard stays={data.staysBySpecies} />
        </div>
      </div>
    </>
  );
}
