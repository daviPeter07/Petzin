import { describe, expect, it } from 'vitest';
import {
  deactivationBlocker,
  kennelSummaryCards,
} from '@/app/(app)/kennels/utils/functions';
import type { Kennel } from '@/schemas/kennel';

const kennel = (overrides: Partial<Kennel>): Kennel => ({
  id: 'k',
  number: 1,
  active: true,
  status: 'FREE',
  currentStay: null,
  nextStay: null,
  upcomingStays: 0,
  ...overrides,
});

describe('canis', () => {
  it('conta livres, ocupados e inativos de hoje', () => {
    const cards = kennelSummaryCards([
      kennel({ status: 'FREE' }),
      kennel({ status: 'OCCUPIED' }),
      kennel({ status: 'INACTIVE', active: false }),
      kennel({ status: 'FREE' }),
    ]);
    expect(cards.map((card) => card.value)).toEqual(['2', '1', '1', '0']);
  });

  it('com reserva em andamento ou por vir, não desativa', () => {
    expect(deactivationBlocker(kennel({ upcomingStays: 0 }))).toBeNull();
    expect(deactivationBlocker(kennel({ upcomingStays: 2 }))).toBe(
      'Tem 2 reservas em andamento ou por vir.',
    );
  });
});
