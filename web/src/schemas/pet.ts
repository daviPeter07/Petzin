export const PET_SPECIES = ['DOG', 'CAT', 'OTHER'] as const;
export type PetSpecies = (typeof PET_SPECIES)[number];

export interface Pet {
  id: string;
  name: string;
  species: PetSpecies;
  breed: string | null;
  /** Public URL of the profile photo, or null when the pet has none. */
  photoUrl: string | null;
  owner: { id: string; name: string; phone: string };
  createdAt: string;
}

export interface PetsSummary {
  total: number;
  bySpecies: Record<PetSpecies, number>;
}

export interface PetPayload {
  name: string;
  species: PetSpecies;
  breed: string | null;
  ownerId: string;
}

export const PET_PHOTO_RULES = {
  maxBytes: 5 * 1024 * 1024,
  types: ['image/jpeg', 'image/png', 'image/webp'],
} as const;
