import type { PetSpecies } from './pet';

export interface Owner {
  id: string;
  name: string;
  /** Digits only, as the API stores it. */
  phone: string;
  petsCount: number;
  createdAt: string;
}

export interface OwnerDetails extends Owner {
  pets: {
    id: string;
    name: string;
    species: PetSpecies;
    breed: string | null;
    photoUrl: string | null;
  }[];
}

export interface OwnersSummary {
  owners: number;
  pets: number;
  withoutPets: number;
  newOwners: number;
}

export interface OwnerPayload {
  name: string;
  phone: string;
}
