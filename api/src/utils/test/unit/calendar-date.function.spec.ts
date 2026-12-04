import {
  fromDbDate,
  shiftDate,
  toDbDate,
  todayInTimeZone,
} from '@/utils/functions/calendar-date.function';

describe('calendar dates', () => {
  it('"hoje" é o dia no fuso do hotel, não o do servidor', () => {
    // 02:30 UTC on Dec 5 is still Dec 4 in Manaus (UTC-4).
    const now = new Date('2026-12-05T02:30:00Z');
    expect(todayInTimeZone('America/Manaus', now)).toBe('2026-12-04');
    expect(todayInTimeZone('UTC', now)).toBe('2026-12-05');
  });

  it('ida e volta pelo banco preserva o dia', () => {
    expect(fromDbDate(toDbDate('2026-11-10'))).toBe('2026-11-10');
  });

  it('desloca dias atravessando mês e ano', () => {
    expect(shiftDate('2026-12-31', 1)).toBe('2027-01-01');
    expect(shiftDate('2026-03-01', -1)).toBe('2026-02-28');
  });
});
