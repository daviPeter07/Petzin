import type { SpeciesSummary } from '../../species/types/species-response.type';

export type PetResponse = {
  id: string;
  name: string;
  species: SpeciesSummary;
  breed: string | null;
  photoUrl: string | null;
  owner: { id: string; name: string; phone: string };
  createdAt: string;
};

export type PetsSummaryResponse = {
  total: number;
  /** Most common first. */
  bySpecies: { species: { id: string; name: string }; pets: number }[];
};
