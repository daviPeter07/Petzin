'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { PawPrintIcon } from 'lucide-react';
import type { SummaryCard } from '@/components/summary-cards';
import { speciesIcon } from '@/constants/pet';
import { healthRecordsQueryKey, petsQueryKey } from '@/hooks/use-pets';
import type { TableState } from '@/hooks/use-table-state';
import type {
  HealthRecordPayload,
  HealthRecordType,
} from '@/schemas/health-record';
import {
  PET_PHOTO_RULES,
  type Pet,
  type PetPayload,
  type PetsSummary,
} from '@/schemas/pet';
import { healthRecordsService } from '@/services/health-records';
import { petsService } from '@/services/pets';
import { toListParams } from '@/utils/table';
import { PETS_PATH } from './constants';
import type { HealthRecordFormValues, PetFormValues } from './types';

export function usePetsPage(state: TableState) {
  const params = toListParams(state);
  return useQuery({
    queryKey: [...petsQueryKey, 'list', params],
    queryFn: ({ signal }) => petsService.list(params, signal),
    placeholderData: keepPreviousData,
  });
}

export function usePetsSummary() {
  return useQuery({
    queryKey: [...petsQueryKey, 'summary'],
    queryFn: ({ signal }) => petsService.summary(signal),
  });
}

export function usePet(id: string) {
  return useQuery({
    queryKey: [...petsQueryKey, 'details', id],
    queryFn: ({ signal }) => petsService.get(id, signal),
    retry: false,
  });
}

export function useHealthRecords(petId: string) {
  return useQuery({
    queryKey: healthRecordsQueryKey(petId),
    queryFn: ({ signal }) => healthRecordsService.list(petId, signal),
  });
}

/** Total plus the three most common species; each species KPI filters the table. */
export function petSummaryCards(
  summary?: PetsSummary,
  activeSpeciesId?: string | null,
): SummaryCard[] {
  const species = summary?.bySpecies.slice(0, 3) ?? [];
  return [
    {
      key: 'pets',
      label: 'Pets',
      value: String(summary?.total ?? 0),
      icon: PawPrintIcon,
    },
    ...species.map(({ species, pets }) => ({
      key: species.id,
      label: species.name,
      value: String(pets),
      icon: speciesIcon(species.name),
      href: `${PETS_PATH}?speciesId=${species.id}`,
      active: activeSpeciesId === species.id,
    })),
  ];
}

export function toPetFormValues(pet?: Pet, ownerId = ''): PetFormValues {
  return {
    name: pet?.name ?? '',
    speciesId: pet?.species.id ?? '',
    breed: pet?.breed ?? '',
    ownerId: pet?.owner.id ?? ownerId,
  };
}

export function toPetPayload(values: PetFormValues): PetPayload {
  return {
    name: values.name.trim(),
    speciesId: values.speciesId,
    breed: values.breed.trim() || null,
    ownerId: values.ownerId,
  };
}

export function toHealthRecordPayload(
  values: HealthRecordFormValues,
): HealthRecordPayload {
  return {
    type: values.type as HealthRecordType,
    recordedOn: values.recordedOn,
    description: values.description.trim(),
  };
}

export function petHref(id: string) {
  return `/pets/${id}`;
}

/** Same limits as the API, checked before sending so the user doesn't wait for a refusal. */
export function photoProblem(file: File): string | null {
  if (!(PET_PHOTO_RULES.types as readonly string[]).includes(file.type)) {
    return 'Envie uma foto em JPG, PNG ou WebP.';
  }
  if (file.size > PET_PHOTO_RULES.maxBytes) {
    return 'A foto pode ter no máximo 5 MB.';
  }
  return null;
}
