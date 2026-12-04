import { describe, expect, it } from 'vitest';
import { ownerSummaryCards } from '@/app/(app)/owners/utils/functions';

const summary = { owners: 10, pets: 14, withoutPets: 2, newOwners: 3 };

describe('ownerSummaryCards', () => {
  it('"Sem pets" e "Novos em 30 dias" filtram a tabela', () => {
    const cards = ownerSummaryCards(summary);
    expect(cards.map((card) => card.href)).toEqual([
      undefined,
      undefined,
      '/owners?hasPets=false',
      '/owners?createdWithin=30',
    ]);
  });

  it('reconhece o filtro aplicado', () => {
    const cards = ownerSummaryCards(summary, { hasPets: 'false' });
    expect(cards[2]).toMatchObject({
      href: '/owners?hasPets=false',
      active: true,
    });
  });
});
