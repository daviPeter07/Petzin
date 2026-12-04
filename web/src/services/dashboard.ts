import { apiClient } from '@/lib/apiClient';
import type { Period } from '@/constants/period';
import type { DashboardData } from '@/schemas/dashboard';

export const dashboardService = {
  async overview(period: Period, signal?: AbortSignal): Promise<DashboardData> {
    return (
      await apiClient.get<DashboardData>('/dashboard', { period }, signal)
    ).data;
  },
};
