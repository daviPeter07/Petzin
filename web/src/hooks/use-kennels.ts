'use client';

import { dashboardQueryKey } from './use-dashboard';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { kennelsService } from '@/services/kennels';
import { reservationsQueryKey } from './use-reservations';

export const kennelsQueryKey = ['kennels'] as const;

export function useKennels() {
  return useQuery({
    queryKey: kennelsQueryKey,
    queryFn: ({ signal }) => kennelsService.list(signal),
  });
}

export function useSetKennelActive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      kennelsService.setActive(id, active),
    // Availability counts active kennels.
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: kennelsQueryKey }),
        queryClient.invalidateQueries({ queryKey: reservationsQueryKey }),
        queryClient.invalidateQueries({ queryKey: dashboardQueryKey }),
      ]),
  });
}
