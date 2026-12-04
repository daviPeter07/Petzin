import type { PetSpecies } from '@/schemas/pet';

export const SPECIES_LABELS: Record<PetSpecies, string> = {
  DOG: 'Cachorro',
  CAT: 'Gato',
  OTHER: 'Outro',
};

export const SPECIES_OPTIONS = Object.entries(SPECIES_LABELS).map(
  ([value, label]) => ({ value, label }),
);
