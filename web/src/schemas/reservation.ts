import type { PetSpecies } from './pet';

/** CONFIRMED is a stay that hasn't started; the API derives the others from today's date. */
export const RESERVATION_STATUSES = [
  'CONFIRMED',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED',
] as const;
export type ReservationStatus = (typeof RESERVATION_STATUSES)[number];

export interface Reservation {
  id: string;
  code: number;
  status: ReservationStatus;
  canCancel: boolean;
  checkIn: string;
  checkOut: string;
  nights: number;
  dailyRate: string;
  total: string;
  kennel: { id: string; number: number };
  owner: { id: string; name: string; phone: string };
  pets: {
    id: string;
    name: string;
    species: PetSpecies;
    breed: string | null;
    photoUrl: string | null;
  }[];
  createdAt: string;
  cancelledAt: string | null;
}

export interface ReservationPayload {
  ownerId: string;
  petIds: string[];
  checkIn: string;
  checkOut: string;
}

export interface Availability {
  checkIn: string;
  checkOut: string;
  nights: number;
  dailyRate: string;
  total: string;
  freeKennels: number;
  available: boolean;
}

export interface ReservationsSummary {
  reservations: number;
  revenue: string;
  hostedPets: number;
  checkInsToday: number;
  checkOutsToday: number;
}
