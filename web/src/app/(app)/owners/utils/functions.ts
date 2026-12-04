'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { DogIcon, UserPlusIcon, UserRoundXIcon, UsersIcon } from 'lucide-react';
import type { SummaryCard } from '@/components/summary-cards';
import { ownersQueryKey } from '@/hooks/use-owners';
import type { TableState } from '@/hooks/use-table-state';
import type { OwnersSummary } from '@/schemas/owner';
import { ownersService } from '@/services/owners';
import { toListParams } from '@/utils/table';
import { OWNERS_PATH } from './constants';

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

/** "Sem pets" and "Novos em 30 dias" filter the table. */
export function ownerSummaryCards(
  summary?: OwnersSummary,
  filters: Record<string, string> = {},
): SummaryCard[] {
  const filterLink = (key: string, value: string) => {
    const active = filters[key] === value;
    return {
      href: `${OWNERS_PATH}?${key}=${value}`,
      active,
    };
  };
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
    },
    {
      key: 'withoutPets',
      label: 'Sem pets cadastrados',
      value: value(summary?.withoutPets),
      icon: UserRoundXIcon,
      ...filterLink('hasPets', 'false'),
    },
    {
      key: 'new',
      label: 'Novos em 30 dias',
      value: value(summary?.newOwners),
      icon: UserPlusIcon,
      ...filterLink('createdWithin', '30'),
    },
  ];
}

export function ownerHref(id: string) {
  return `/owners/${id}`;
}
