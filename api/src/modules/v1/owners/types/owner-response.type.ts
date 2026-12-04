import type { PetSpecies } from '@prisma/client';

export type OwnerResponse = {
  id: string;
  name: string;
  phone: string;
  petsCount: number;
  createdAt: string;
};

export type OwnerDetailsResponse = OwnerResponse & {
  pets: {
    id: string;
    name: string;
    species: PetSpecies;
    breed: string | null;
  }[];
};

export type OwnersSummaryResponse = {
  owners: number;
  pets: number;
  withoutPets: number;
  newOwners: number;
};
