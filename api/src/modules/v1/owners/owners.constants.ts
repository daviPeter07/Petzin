export const OWNER_ERROR_CODES = {
  OWNER_HAS_PETS: 'OWNER_HAS_PETS',
} as const;

export const OWNER_LIMITS = { nameLength: 120 } as const;

export const OWNER_SORT_KEYS = ['name', 'petsCount', 'createdAt'] as const;
export type OwnerSortKey = (typeof OWNER_SORT_KEYS)[number];

export const OWNER_SELECT = {
  id: true,
  name: true,
  phone: true,
  createdAt: true,
  _count: { select: { pets: true } },
} as const;

/** "New" in the summary: registered in the last N days. */
export const NEW_OWNER_DAYS = 30;

/** Choices of the "Cadastro" filter, in days. */
export const OWNER_RECENT_DAYS = ['7', '30', '90'] as const;
