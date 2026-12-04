import { describe, expect, it } from 'vitest';
import {
  formatCurrencyBR,
  formatDateBR,
  formatDateTimeBR,
  formatDayMonthBR,
  formatMonthYearBR,
  initials,
} from '@/lib/format';

describe('formatDateBR', () => {
  it('formata data de calendário sem deslocar o dia', () => {
    expect(formatDateBR('2026-12-10')).toBe('10/12/2026');
  });

  it('formata a data de um instante no fuso de Manaus', () => {
    expect(formatDateBR('2026-12-11T02:30:00.000Z')).toBe('10/12/2026');
  });

  it('mostra traço quando não há data', () => {
    expect(formatDateBR(null)).toBe('-');
  });
});

describe('formatDateTimeBR', () => {
  it('formata data e hora em Manaus', () => {
    expect(formatDateTimeBR('2026-12-03T18:00:00.000Z')).toBe(
      '03/12/2026 14:00',
    );
  });
});

describe('formatCurrencyBR', () => {
  it('aceita a string decimal que a API devolve', () => {
    expect(formatCurrencyBR('350.00')).toBe('R$ 350,00');
    expect(formatCurrencyBR('1234.5')).toBe('R$ 1.234,50');
  });
});

describe('initials', () => {
  it('usa as iniciais dos dois primeiros nomes', () => {
    expect(initials('carlos  almeida souza')).toBe('CA');
    expect(initials('Ana')).toBe('A');
  });
});

describe('formatDayMonthBR e formatMonthYearBR', () => {
  it('abrevia a data sem passar por Date', () => {
    expect(formatDayMonthBR('2026-12-03')).toBe('03 dez');
    expect(formatDayMonthBR('2026-01-31')).toBe('31 jan');
    expect(formatMonthYearBR('2026-07')).toBe('jul/26');
  });
});
