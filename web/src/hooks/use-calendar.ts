'use client';

import { useQuery, type QueryClient } from '@tanstack/react-query';
import { calendarService } from '@/services/calendar';

export const calendarTodayQueryKey = ['calendar', 'today'] as const;

const TODAY_STALE_TIME = 5 * 60_000;

/** Today at the hotel, from the API: the only place the day comes from. Undefined while loading. */
export function useHotelToday() {
  return useQuery({
    queryKey: calendarTodayQueryKey,
    queryFn: ({ signal }) => calendarService.today(signal),
    staleTime: TODAY_STALE_TIME,
    select: (data) => data.today,
  }).data;
}

/** Same value for query functions, which run outside React. */
export async function fetchHotelToday(queryClient: QueryClient) {
  const { today } = await queryClient.fetchQuery({
    queryKey: calendarTodayQueryKey,
    queryFn: ({ signal }) => calendarService.today(signal),
    staleTime: TODAY_STALE_TIME,
  });
  return today;
}
