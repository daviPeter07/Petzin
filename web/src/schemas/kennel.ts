import type { PetSpecies } from './pet';

export const KENNEL_STATUSES = ['FREE', 'OCCUPIED', 'INACTIVE'] as const;
export type KennelStatus = (typeof KENNEL_STATUSES)[number];

export interface KennelStay {
  reservationId: string;
  code: number;
  checkIn: string;
  checkOut: string;
  owner: { id: string; name: string };
  pets: {
    id: string;
    name: string;
    species: PetSpecies;
    photoUrl: string | null;
  }[];
}

export interface Kennel {
  id: string;
  number: number;
  active: boolean;
  /** Today, in the hotel's time zone. */
  status: KennelStatus;
  currentStay: KennelStay | null;
  nextStay: KennelStay | null;
  /** Stays in progress or ahead; they block deactivation. */
  upcomingStays: number;
}
