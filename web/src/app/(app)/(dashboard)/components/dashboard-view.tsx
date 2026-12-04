'use client';

import { PeriodFilter } from '@/components/filters/period-filter';
import { PageHeader } from '@/components/layout/page-header';
import { PrimaryAction } from '@/components/layout/primary-action';
import { DashboardKpiCards } from './dashboard-kpi-cards';
import { DashboardMonthlyChart } from './dashboard-monthly-chart';
import { DashboardOccupancyCard } from './dashboard-occupancy-card';
import { DashboardRevenueChart } from './dashboard-revenue-chart';
import { DashboardSpeciesCard } from './dashboard-species-card';
import { EMPTY_DASHBOARD } from '@/app/(app)/(dashboard)/utils/constants';
import { usePeriod } from '@/hooks/use-period';
import { periodLabel } from '@/utils/period';
import type { DashboardData } from '@/app/(app)/(dashboard)/utils/types';

export function DashboardView({
  data = EMPTY_DASHBOARD,
}: {
  data?: DashboardData;
}) {
  const [period] = usePeriod();

  return (
    <>
      <PageHeader
        title="Painel"
        description="Visão geral da hospedagem e do desempenho do hotel."
        actions={
          <>
            <PeriodFilter />
            <PrimaryAction href="/reservations/new" label="Nova reserva" />
          </>
        }
      />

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
    </>
  );
}
