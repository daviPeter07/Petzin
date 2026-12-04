export type DateWindow = { from: string; to: string };

export type DashboardData = {
  /** Today in the hotel's time zone, for the KPI links. */
  today: string;
  /** Days measured and the span right before them; `previous` is null for the whole history. */
  comparison: { current: DateWindow; previous: DateWindow | null };
  revenue: { current: string; previous: string | null };
  reservations: { current: number; previous: number | null };
  checkInsToday: number;
  checkOutsToday: number;
  revenueByDay: { date: string; revenue: string }[];
  reservationsByMonth: { month: string; reservations: number }[];
  occupancy: { occupied: number; free: number; inactive: number } | null;
  /** Most common first. */
  staysBySpecies: { species: { id: string; name: string }; stays: number }[];
};
