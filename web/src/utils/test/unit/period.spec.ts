import { describe, expect, it } from 'vitest';
import { periodLabel } from '@/utils/period';

describe('periodLabel', () => {
  it('devolve o texto do período em minúsculas', () => {
    expect(periodLabel('7')).toBe('últimos 7 dias');
    expect(periodLabel('90')).toBe('últimos 90 dias');
    expect(periodLabel('all')).toBe('todo o período');
  });

  it('cai no período padrão quando o valor é desconhecido', () => {
    expect(periodLabel('999')).toBe('últimos 30 dias');
  });
});
