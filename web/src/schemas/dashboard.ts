import type { PetSpecies } from './pet';

export type DashboardSpecies = PetSpecies;

export type DashboardData = {
  revenue: { current: string; previous: string };
  reservations: { current: number; previous: number };
  checkInsToday: number;
  checkOutsToday: number;
  revenueByDay: { date: string; revenue: string }[];
  reservationsByMonth: { month: string; reservations: number }[];
  occupancy: { occupied: number; free: number; inactive: number } | null;
  staysBySpecies: { species: DashboardSpecies; stays: number }[];
};
