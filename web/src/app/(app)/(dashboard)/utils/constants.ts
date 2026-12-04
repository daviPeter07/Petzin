import type { DashboardData } from '@/schemas/dashboard';

export const EMPTY_DASHBOARD: DashboardData = {
  today: '',
  comparison: { current: { from: '', to: '' }, previous: null },
  revenue: { current: '0', previous: '0' },
  reservations: { current: 0, previous: 0 },
  checkInsToday: 0,
  checkOutsToday: 0,
  revenueByDay: [],
  reservationsByMonth: [],
  occupancy: null,
  staysBySpecies: [],
};
