import { apiClient } from '@/lib/apiClient';
import type { CalendarToday } from '@/schemas/calendar';

export const calendarService = {
  async today(signal?: AbortSignal): Promise<CalendarToday> {
    return (
      await apiClient.get<CalendarToday>('/calendar/today', undefined, signal)
    ).data;
  },
};
