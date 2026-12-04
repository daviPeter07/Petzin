'use client';

import { toast } from 'sonner';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { HealthRecordPayload } from '@/schemas/health-record';
import type { PetPayload } from '@/schemas/pet';
import { healthRecordsService } from '@/services/health-records';
import { petsService } from '@/services/pets';

export const petsQueryKey = ['pets'] as const;
export const healthRecordsQueryKey = (petId: string) =>
  [...petsQueryKey, 'details', petId, 'health-records'] as const;

// Owners show how many pets they have, so pet changes refresh them too.
function useInvalidatePets() {
  const queryClient = useQueryClient();
  return (deletedId?: string) =>
    Promise.all([
      queryClient.invalidateQueries({
        queryKey: petsQueryKey,
        predicate: ({ queryKey }) => !deletedId || queryKey[2] !== deletedId,
      }),
      queryClient.invalidateQueries({ queryKey: ['owners'] }),
    ]);
}

export function useCreatePet() {
  const invalidate = useInvalidatePets();
  return useMutation({
    mutationFn: (payload: PetPayload) => petsService.create(payload),
    onSuccess: (pet) => {
      toast.success(`Pet ${pet.name} cadastrado.`);
      return invalidate();
    },
  });
}

export function useUpdatePet() {
  const invalidate = useInvalidatePets();
  return useMutation({
    mutationFn: ({ id, ...payload }: PetPayload & { id: string }) =>
      petsService.update(id, payload),
    onSuccess: () => invalidate(),
  });
}

export function useDeletePet() {
  const invalidate = useInvalidatePets();
  return useMutation({
    mutationFn: (id: string) => petsService.delete(id),
    // The deleted record's own page is leaving; refetching it would only flash a 404.
    onSuccess: (_, id) => invalidate(id),
  });
}

export function useUploadPetPhoto() {
  const invalidate = useInvalidatePets();
  return useMutation({
    mutationFn: ({ id, photo }: { id: string; photo: File }) =>
      petsService.uploadPhoto(id, photo),
    onSuccess: () => invalidate(),
  });
}

export function useRemovePetPhoto() {
  const invalidate = useInvalidatePets();
  return useMutation({
    mutationFn: (id: string) => petsService.removePhoto(id),
    onSuccess: () => invalidate(),
  });
}

export function useCreateHealthRecord(petId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: HealthRecordPayload) =>
      healthRecordsService.create(petId, payload),
    onSuccess: () => {
      toast.success('Registro adicionado ao histórico.');
      return queryClient.invalidateQueries({
        queryKey: healthRecordsQueryKey(petId),
      });
    },
  });
}

export function useDeleteHealthRecord(petId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (recordId: string) =>
      healthRecordsService.remove(petId, recordId),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: healthRecordsQueryKey(petId) }),
  });
}
