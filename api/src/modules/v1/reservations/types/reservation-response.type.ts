import type { SpeciesSummary } from '../../species/types/species-response.type';
import type { ReservationStage } from '../reservations.constants';

export type ReservationResponse = {
  id: string;
  code: number;
  status: ReservationStage;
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
    species: SpeciesSummary;
    breed: string | null;
    photoUrl: string | null;
  }[];
  createdAt: string;
  cancelledAt: string | null;
};

export type AvailabilityResponse = {
  checkIn: string;
  checkOut: string;
  nights: number;
  dailyRate: string;
  total: string;
  freeKennels: number;
  available: boolean;
};

export type ReservationsSummaryResponse = {
  /** Today in the hotel's time zone, for links such as "entradas hoje". */
  today: string;
  reservations: number;
  revenue: string;
  hostedPets: number;
  checkInsToday: number;
  checkOutsToday: number;
};
