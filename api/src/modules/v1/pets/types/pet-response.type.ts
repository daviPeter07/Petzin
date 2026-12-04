import type { PetSpecies } from '@prisma/client';

export type PetResponse = {
  id: string;
  name: string;
  species: PetSpecies;
  breed: string | null;
  photoUrl: string | null;
  owner: { id: string; name: string; phone: string };
  createdAt: string;
};

export type PetsSummaryResponse = {
  total: number;
  bySpecies: Record<PetSpecies, number>;
};
