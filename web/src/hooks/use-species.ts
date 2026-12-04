'use client';

import { toast } from 'sonner';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';
import type { SpeciesPayload } from '@/schemas/species';
import { speciesService } from '@/services/species';

export const speciesQueryKey = ['species'] as const;

export function useSpecies() {
  return useQuery({
    queryKey: speciesQueryKey,
    queryFn: ({ signal }) => speciesService.list(signal),
    staleTime: 5 * 60_000,
  });
}

/** Species as select options, alphabetical. */
export function useSpeciesOptions() {
  const query = useSpecies();
  const options = useMemo(
    () =>
      (query.data ?? []).map((item) => ({ value: item.id, label: item.name })),
    [query.data],
  );
  return { options, isPending: query.isPending };
}

export function useCreateSpecies() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SpeciesPayload) => speciesService.create(payload),
    onSuccess: (species) => {
      toast.success(`Espécie ${species.name} cadastrada.`);
      return queryClient.invalidateQueries({ queryKey: speciesQueryKey });
    },
  });
}
