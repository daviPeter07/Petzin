import type { Prisma } from '@prisma/client';
import { onlyDigits } from '@/utils/functions/only-digits.function';
import type { SortOrder } from '@/utils/constants/app.constants';
import type { OwnerSortKey } from './owners.constants';
import type { OwnerResponse } from './types/owner-response.type';

type OwnerFilters = {
  hasPets?: 'true' | 'false';
  createdWithin?: string;
  now?: Date;
};

/** The table's filters: search, with or without pets, registered in the last N days. */
export function ownerWhere(
  search: string | undefined,
  { hasPets, createdWithin, now = new Date() }: OwnerFilters = {},
): Prisma.OwnerWhereInput {
  return {
    ...ownerSearchWhere(search),
    ...(hasPets && { pets: hasPets === 'true' ? { some: {} } : { none: {} } }),
    ...(createdWithin && {
      createdAt: {
        gte: new Date(now.getTime() - Number(createdWithin) * 86_400_000),
      },
    }),
  };
}

/** Name, or phone when the search has digits: "(92) 9912" finds 92991234567. */
export function ownerSearchWhere(search?: string): Prisma.OwnerWhereInput {
  if (!search) return {};

  const digits = onlyDigits(search);
  return {
    OR: [
      { name: { contains: search, mode: 'insensitive' } },
      ...(digits ? [{ phone: { contains: digits } }] : []),
    ],
  };
}

export function ownerOrderBy(
  sort: OwnerSortKey | undefined,
  order: SortOrder = 'asc',
): Prisma.OwnerOrderByWithRelationInput[] {
  const tieBreaker = { id: 'asc' } as const;
  switch (sort) {
    case 'name':
      return [{ name: order }, tieBreaker];
    case 'petsCount':
      return [{ pets: { _count: order } }, tieBreaker];
    case 'createdAt':
      return [{ createdAt: order }, tieBreaker];
    default:
      return [{ createdAt: 'desc' }, tieBreaker];
  }
}

type OwnerRow = {
  id: string;
  name: string;
  phone: string;
  createdAt: Date;
  _count: { pets: number };
};

export function toOwnerResponse(owner: OwnerRow): OwnerResponse {
  return {
    id: owner.id,
    name: owner.name,
    phone: owner.phone,
    petsCount: owner._count.pets,
    createdAt: owner.createdAt.toISOString(),
  };
}
