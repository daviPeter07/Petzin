import { describe, expect, it } from 'vitest';
import {
  comparisonDetails,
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

describe('comparisonDetails', () => {
  it('mostra as datas do período e do anterior', () => {
    expect(
      comparisonDetails({
        current: { from: '2026-11-05', to: '2026-12-04' },
        previous: { from: '2026-10-06', to: '2026-11-04' },
      }),
    ).toMatchObject({
      title: 'Comparação',
      lines: [
        'Período: 05/11/2026 a 04/12/2026',
        'Anterior: 06/10/2026 a 04/11/2026',
      ],
    });
  });

  it('em todo o período, explica que não há com o que comparar', () => {
    const details = comparisonDetails({
      current: { from: '2026-07-10', to: '2026-12-04' },
      previous: null,
    });
    expect(details?.hint).toBe('Todo o período');
    expect(details?.lines[0]).toBe(
      'Desde 10/07/2026, a primeira estadia, até hoje.',
    );
  });

  it('sem nenhuma estadia, não inventa data de início', () => {
    const details = comparisonDetails(
      { current: { from: '2026-12-04', to: '2026-12-04' }, previous: null },
      false,
    );
    expect(details?.lines[0]).toBe('Ainda não há estadias registradas.');
  });
});
