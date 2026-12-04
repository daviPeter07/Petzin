export const SPECIES_ERROR_CODES = {
  SPECIES_ALREADY_EXISTS: 'SPECIES_ALREADY_EXISTS',
} as const;

export const SPECIES_LIMITS = { nameLength: 40 } as const;

export const SPECIES_SELECT = {
  id: true,
  name: true,
  canShareKennel: true,
} as const;
