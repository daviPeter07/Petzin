'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { OwnerPayload } from '@/schemas/owner';
import { ownersService } from '@/services/owners';
import { petsQueryKey } from './use-pets';

export const ownersQueryKey = ['owners'] as const;

// Pet lists show the owner's name, so owner changes refresh them too.
function useInvalidateOwners() {
  const queryClient = useQueryClient();
  return (deletedId?: string) =>
    Promise.all([
      queryClient.invalidateQueries({
        queryKey: ownersQueryKey,
        predicate: ({ queryKey }) => !deletedId || queryKey[2] !== deletedId,
      }),
      queryClient.invalidateQueries({ queryKey: petsQueryKey }),
    ]);
}

export function useCreateOwner() {
  const invalidate = useInvalidateOwners();
  return useMutation({
    mutationFn: (payload: OwnerPayload) => ownersService.create(payload),
    onSuccess: () => invalidate(),
  });
}

export function useUpdateOwner() {
  const invalidate = useInvalidateOwners();
  return useMutation({
    mutationFn: ({ id, ...payload }: OwnerPayload & { id: string }) =>
      ownersService.update(id, payload),
    onSuccess: () => invalidate(),
  });
}

export function useDeleteOwner() {
  const invalidate = useInvalidateOwners();
  return useMutation({
    mutationFn: (id: string) => ownersService.delete(id),
    // The deleted record's own page is leaving; refetching it would only flash a 404.
    onSuccess: (_, id) => invalidate(id),
  });
}
