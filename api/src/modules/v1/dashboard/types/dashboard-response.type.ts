import type { PetSpecies } from '@prisma/client';

export type DashboardResponse = {
  /** Stays that started in the period (not cancelled), and in the same span right before it. */
  revenue: { current: string; previous: string };
  reservations: { current: number; previous: number };
  /** Pets arriving and leaving today. */
  checkInsToday: number;
  checkOutsToday: number;
  /** Every day of the period; empty when nothing started in it. */
  revenueByDay: { date: string; revenue: string }[];
  /** `AAAA-MM`, oldest first; empty when there is no history. */
  reservationsByMonth: { month: string; reservations: number }[];
  occupancy: { occupied: number; free: number; inactive: number };
  staysBySpecies: { species: PetSpecies; stays: number }[];
};
