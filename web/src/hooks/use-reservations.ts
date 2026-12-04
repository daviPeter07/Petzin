'use client';

import { dashboardQueryKey } from './use-dashboard';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ReservationPayload } from '@/schemas/reservation';
import { reservationsService } from '@/services/reservations';
import { ownersQueryKey } from './use-owners';
import { petsQueryKey } from './use-pets';

export const reservationsQueryKey = ['reservations'] as const;

function useInvalidateReservations() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: reservationsQueryKey }),
      // Owner and pet pages list their stays.
      queryClient.invalidateQueries({ queryKey: ownersQueryKey }),
      queryClient.invalidateQueries({ queryKey: petsQueryKey }),
      queryClient.invalidateQueries({ queryKey: dashboardQueryKey }),
    ]);
}

export function useCreateReservation() {
  const invalidate = useInvalidateReservations();
  return useMutation({
    mutationFn: (payload: ReservationPayload) =>
      reservationsService.create(payload),
    onSuccess: () => invalidate(),
  });
}

export function useCancelReservation() {
  const invalidate = useInvalidateReservations();
  return useMutation({
    mutationFn: (id: string) => reservationsService.cancel(id),
    onSuccess: () => invalidate(),
  });
}

/** Latest stays of an owner or a pet, for their pages. */
export function useStays(filter: { ownerId: string } | { petId: string }) {
  const params = { ...filter, perPage: 10 };
  return useQuery({
    queryKey: [...reservationsQueryKey, 'list', params],
    queryFn: ({ signal }) => reservationsService.list(params, signal),
  });
}
