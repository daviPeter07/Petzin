export interface DailyRate {
  id: string;
  /** Decimal string, e.g. "70.00". */
  amount: string;
  createdAt: string;
  current: boolean;
}

export interface DailyRatePayload {
  amount: string;
}
