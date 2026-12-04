import { describe, expect, it } from 'vitest';
import {
  kennelHref,
  reservationSummaryCards,
} from '@/app/(app)/reservations/utils/functions';

const summary = {
  today: '2026-12-04',
  reservations: 8,
  revenue: '1200.00',
  hostedPets: 3,
  checkInsToday: 1,
  checkOutsToday: 0,
};

describe('reservationSummaryCards', () => {
  it('hospedados agora e entradas de hoje filtram a tabela', () => {
    const cards = reservationSummaryCards(summary);
    expect(cards.map((card) => card.href)).toEqual([
      undefined,
      '/reservations?status=IN_PROGRESS',
      '/reservations?status=ACTIVE&checkIn=2026-12-04',
      undefined,
    ]);
  });

  it('marca o filtro aplicado', () => {
    const cards = reservationSummaryCards(summary, {
      status: 'ACTIVE',
      checkIn: '2026-12-04',
    });
    expect(cards[2]).toMatchObject({
      href: '/reservations?status=ACTIVE&checkIn=2026-12-04',
      active: true,
    });
  });
});

describe('kennelHref', () => {
  it('leva ao card do canil no quadro', () => {
    expect(kennelHref(3)).toBe('/kennels#canil-3');
  });
});
