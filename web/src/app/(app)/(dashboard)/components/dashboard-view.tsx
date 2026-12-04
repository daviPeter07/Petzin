'use client';

import { DashboardSkeleton } from '@/components/skeleton/page-skeletons';
import { usePeriod } from '@/hooks/use-period';
import { handleApiError } from '@/schemas/base';
import { useDashboard } from '../utils/functions';
import { DashboardContent } from './dashboard-content';

export function DashboardView() {
  const [period] = usePeriod();
  const dashboard = useDashboard(period);

  if (dashboard.isPending) return <DashboardSkeleton />;

  return (
    <DashboardContent
      data={dashboard.data}
      isRefreshing={dashboard.isPlaceholderData}
      error={dashboard.isError ? handleApiError(dashboard.error) : undefined}
    />
  );
}
