import type { SpeciesSummary } from '../../species/types/species-response.type';
import type { KennelStatus } from '../kennels.constants';

export type KennelStay = {
  reservationId: string;
  code: number;
  checkIn: string;
  checkOut: string;
  owner: { id: string; name: string };
  pets: {
    id: string;
    name: string;
    species: SpeciesSummary;
    photoUrl: string | null;
  }[];
};

export type KennelResponse = {
  id: string;
  number: number;
  active: boolean;
  /** Today, in the hotel's time zone. */
  status: KennelStatus;
  currentStay: KennelStay | null;
  nextStay: KennelStay | null;
  /** Confirmed stays still to happen or in progress: they block deactivation. */
  upcomingStays: number;
};
