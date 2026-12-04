'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { DogIcon, UserPlusIcon, UserRoundXIcon, UsersIcon } from 'lucide-react';
import type { SummaryCard } from '@/components/summary-cards';
import { ownersQueryKey } from '@/hooks/use-owners';
import type { TableState } from '@/hooks/use-table-state';
import type { Owner, OwnerPayload, OwnersSummary } from '@/schemas/owner';
import { ownersService } from '@/services/owners';
import { formatPhoneInput, onlyDigits } from '@/utils/form-fields';
import { toListParams } from '@/utils/table';
import type { OwnerFormValues } from './types';

export function useOwnersPage(state: TableState) {
  const params = toListParams(state);
  return useQuery({
    queryKey: [...ownersQueryKey, 'list', params],
    queryFn: ({ signal }) => ownersService.list(params, signal),
    placeholderData: keepPreviousData,
  });
}

export function useOwnersSummary() {
  return useQuery({
    queryKey: [...ownersQueryKey, 'summary'],
    queryFn: ({ signal }) => ownersService.summary(signal),
  });
}

export function useOwner(id: string) {
  return useQuery({
    queryKey: [...ownersQueryKey, 'details', id],
    queryFn: ({ signal }) => ownersService.details(id, signal),
    retry: false,
  });
}

export function ownerSummaryCards(summary?: OwnersSummary): SummaryCard[] {
  const value = (count?: number) => String(count ?? 0);
  return [
    {
      key: 'owners',
      label: 'Tutores',
      value: value(summary?.owners),
      icon: UsersIcon,
    },
    {
      key: 'pets',
      label: 'Pets cadastrados',
      value: value(summary?.pets),
      icon: DogIcon,
      tone: 'highlight',
    },
    {
      key: 'withoutPets',
      label: 'Sem pets cadastrados',
      value: value(summary?.withoutPets),
      icon: UserRoundXIcon,
      tone: 'warning',
    },
    {
      key: 'new',
      label: 'Novos em 30 dias',
      value: value(summary?.newOwners),
      icon: UserPlusIcon,
    },
  ];
}

export function toOwnerFormValues(owner?: Owner): OwnerFormValues {
  return {
    name: owner?.name ?? '',
    phone: owner ? formatPhoneInput(owner.phone) : '',
  };
}

export function toOwnerPayload(values: OwnerFormValues): OwnerPayload {
  return { name: values.name.trim(), phone: onlyDigits(values.phone) };
}

export function ownerHref(id: string) {
  return `/owners/${id}`;
}
