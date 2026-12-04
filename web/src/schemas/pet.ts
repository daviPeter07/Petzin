import type { SpeciesSummary } from './species';

export interface Pet {
  id: string;
  name: string;
  species: SpeciesSummary;
  breed: string | null;
  /** Public URL of the profile photo, or null when the pet has none. */
  photoUrl: string | null;
  owner: { id: string; name: string; phone: string };
  createdAt: string;
}

export interface PetsSummary {
  total: number;
  /** Most common first. */
  bySpecies: { species: { id: string; name: string }; pets: number }[];
}

export interface PetPayload {
  name: string;
  speciesId: string;
  breed: string | null;
  ownerId: string;
}

export const PET_PHOTO_RULES = {
  maxBytes: 5 * 1024 * 1024,
  types: ['image/jpeg', 'image/png', 'image/webp'],
} as const;
