export const DAILY_RATE_ERROR_CODES = {
  DAILY_RATE_UNCHANGED: 'DAILY_RATE_UNCHANGED',
} as const;

/** NUMERIC(10,2): up to 99,999,999.99. */
export const DAILY_RATE_LIMITS = { maxCents: 9_999_999_999 } as const;
