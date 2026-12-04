export type DailyRateResponse = {
  id: string;
  amount: string;
  createdAt: string;
  /** The latest rate is the one new reservations copy. */
  current: boolean;
};
