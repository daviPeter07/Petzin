// Calendar dates travel as `AAAA-MM-DD` and are stored as DATE; they never go through
// the local time zone, so 2026-11-10 can't turn into 09/11 at night.

/** Today in the hotel's time zone, as `AAAA-MM-DD`. */
export function todayInTimeZone(timeZone: string, now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function toDbDate(date: string): Date {
  return new Date(`${date}T00:00:00.000Z`);
}

export function fromDbDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function shiftDate(date: string, days: number): string {
  const shifted = toDbDate(date);
  shifted.setUTCDate(shifted.getUTCDate() + days);
  return fromDbDate(shifted);
}
