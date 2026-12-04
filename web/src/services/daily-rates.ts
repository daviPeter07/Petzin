import { apiClient } from '@/lib/apiClient';
import type { ListParams } from '@/lib/apiService';
import type { PaginatedResponse } from '@/schemas/base';
import type { DailyRate, DailyRatePayload } from '@/schemas/daily-rate';

export const dailyRatesService = {
  async current(signal?: AbortSignal): Promise<DailyRate> {
    return (
      await apiClient.get<DailyRate>('/daily-rates/current', undefined, signal)
    ).data;
  },

  async history(
    params: ListParams,
    signal?: AbortSignal,
  ): Promise<PaginatedResponse<DailyRate>> {
    return (
      await apiClient.get<PaginatedResponse<DailyRate>>(
        '/daily-rates',
        params,
        signal,
      )
    ).data;
  },

  async create(payload: DailyRatePayload): Promise<DailyRate> {
    return (await apiClient.post<DailyRate>('/daily-rates', payload)).data;
  },
};
