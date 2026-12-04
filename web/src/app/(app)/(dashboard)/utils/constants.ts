import type { DashboardData, DashboardSpecies } from '@/schemas/dashboard';

export const SPECIES_LABELS: Record<DashboardSpecies, string> = {
  DOG: 'Cães',
  CAT: 'Gatos',
  OTHER: 'Outros',
};

export const EMPTY_DASHBOARD: DashboardData = {
  revenue: { current: '0', previous: '0' },
  reservations: { current: 0, previous: 0 },
  checkInsToday: 0,
  checkOutsToday: 0,
  revenueByDay: [],
  reservationsByMonth: [],
  occupancy: null,
  staysBySpecies: [],
};
