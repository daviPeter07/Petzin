import { fromCents } from '@/utils/functions/money.function';
import { shiftDate } from '@/utils/functions/calendar-date.function';

export type DateWindow = { from: string; to: string };

/** The last `days` days counting today, and the same span right before them. Both inclusive. */
export function periodWindows(today: string, days: number) {
  const current = { from: shiftDate(today, -(days - 1)), to: today };
  const previous = {
    from: shiftDate(current.from, -days),
    to: shiftDate(current.from, -1),
  };
  return { current, previous };
}

export function inWindow(date: string, { from, to }: DateWindow) {
  return date >= from && date <= to;
}

/** One point per day of the window, zero where nothing started; empty when the whole window is zero. */
export function revenueByDay(
  stays: { checkIn: string; totalCents: number }[],
  window: DateWindow,
): { date: string; revenue: string }[] {
  if (stays.length === 0) return [];

  const byDay = new Map<string, number>();
  for (const stay of stays) {
    byDay.set(stay.checkIn, (byDay.get(stay.checkIn) ?? 0) + stay.totalCents);
  }

  const points: { date: string; revenue: string }[] = [];
  for (let date = window.from; date <= window.to; date = shiftDate(date, 1)) {
    points.push({ date, revenue: fromCents(byDay.get(date) ?? 0) });
  }
  return points;
}

/** `AAAA-MM` of the current month and the `count - 1` before it, oldest first. */
export function lastMonths(today: string, count: number): string[] {
  const [year, month] = today.split('-').map(Number);
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(Date.UTC(year, month - 1 - (count - 1 - index), 1));
    return date.toISOString().slice(0, 7);
  });
}

export function reservationsByMonth(checkIns: string[], months: string[]) {
  if (checkIns.length === 0) return [];
  return months.map((month) => ({
    month,
    reservations: checkIns.filter((checkIn) => checkIn.startsWith(month))
      .length,
  }));
}
