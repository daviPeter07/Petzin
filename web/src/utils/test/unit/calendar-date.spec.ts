import { describe, expect, it } from 'vitest';
import {
  isCalendarDate,
  nightsBetween,
  shiftDate,
} from '@/utils/calendar-date';

describe('datas de calendário', () => {
  it('desloca dias atravessando mês e ano', () => {
    expect(shiftDate('2026-12-03', -30)).toBe('2026-11-03');
    expect(shiftDate('2026-12-31', 1)).toBe('2027-01-01');
  });

  it('conta noites entre entrada e saída', () => {
    expect(nightsBetween('2026-12-10', '2026-12-15')).toBe(5);
  });

  it('reconhece só datas que existem', () => {
    expect(isCalendarDate('2026-12-10')).toBe(true);
    expect(isCalendarDate('2026-02-30')).toBe(false);
    expect(isCalendarDate('10/12/2026')).toBe(false);
  });
});
