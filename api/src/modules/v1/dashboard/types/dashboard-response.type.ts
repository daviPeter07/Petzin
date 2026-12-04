type DateWindow = { from: string; to: string };

export type DashboardResponse = {
  /** Today in the hotel's time zone, for the KPI links. */
  today: string;
  /** The days being measured and the span right before them; `previous` is null for the whole history. */
  comparison: { current: DateWindow; previous: DateWindow | null };
  /** Stays that started in the period (not cancelled), and in the previous span. */
  revenue: { current: string; previous: string | null };
  reservations: { current: number; previous: number | null };
  /** Pets arriving and leaving today. */
  checkInsToday: number;
  checkOutsToday: number;
  /** Every day of the period; empty when nothing started in it. */
  revenueByDay: { date: string; revenue: string }[];
  /** `AAAA-MM`, oldest first; empty when there is no history. */
  reservationsByMonth: { month: string; reservations: number }[];
  occupancy: { occupied: number; free: number; inactive: number };
  /** Most common first. */
  staysBySpecies: { species: { id: string; name: string }; stays: number }[];
};
