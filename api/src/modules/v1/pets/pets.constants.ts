export const PET_ERROR_CODES = {
  PET_HAS_HEALTH_RECORDS: 'PET_HAS_HEALTH_RECORDS',
} as const;

export const PET_LIMITS = { nameLength: 80, breedLength: 80 } as const;

export const PET_SORT_KEYS = ['name', 'owner', 'createdAt'] as const;
export type PetSortKey = (typeof PET_SORT_KEYS)[number];

export const PET_SELECT = {
  id: true,
  name: true,
  species: true,
  breed: true,
  createdAt: true,
  owner: { select: { id: true, name: true, phone: true } },
} as const;
