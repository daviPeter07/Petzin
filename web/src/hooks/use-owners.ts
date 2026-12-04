'use client';

import { toast } from 'sonner';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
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
    onSuccess: (owner, payload) => {
      toast.success(
        !payload.pets?.length
          ? `Tutor ${owner.name} cadastrado.`
          : payload.pets.length === 1
            ? `${owner.name} e ${payload.pets[0].name} cadastrados.`
            : `${owner.name} cadastrado com ${payload.pets.length} pets.`,
      );
      return invalidate();
    },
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

/** The owner select loads them all, sorted by name; enough for a single hotel's front desk. */
const OWNER_OPTIONS_PARAMS = {
  perPage: 100,
  sort: 'name',
  order: 'asc',
} as const;

export function useOwnerOptions() {
  const query = useQuery({
    queryKey: [...ownersQueryKey, 'list', OWNER_OPTIONS_PARAMS],
    queryFn: ({ signal }) => ownersService.list(OWNER_OPTIONS_PARAMS, signal),
  });
  return {
    options: (query.data?.data ?? []).map((owner) => ({
      value: owner.id,
      label: owner.name,
    })),
    isPending: query.isPending,
  };
}
