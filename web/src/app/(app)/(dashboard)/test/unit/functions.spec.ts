import { describe, expect, it } from 'vitest';
import {
  formatVariation,
  occupancyRate,
  shareOf,
  variationOf,
} from '@/app/(app)/(dashboard)/utils/functions';

describe('variationOf', () => {
  it('calcula a variação contra o período anterior', () => {
    expect(variationOf(114.2, 100)).toBeCloseTo(14.2);
    expect(variationOf(50, 100)).toBe(-50);
  });

  it('não compara com um período anterior vazio', () => {
    expect(variationOf(10, 0)).toBeNull();
  });
});

describe('formatVariation', () => {
  it('usa vírgula e mostra o sinal', () => {
    expect(formatVariation(14.2)).toBe('+14,2%');
    expect(formatVariation(-3)).toBe('-3%');
  });
});

describe('occupancyRate', () => {
  it('ignora os canis inativos na capacidade', () => {
    expect(occupancyRate({ occupied: 9, free: 6 })).toBe(60);
    expect(occupancyRate({ occupied: 0, free: 0 })).toBe(0);
  });
});

describe('shareOf', () => {
  it('arredonda a fatia do total', () => {
    expect(shareOf(1, 3)).toBe(33);
    expect(shareOf(0, 0)).toBe(0);
  });
});
