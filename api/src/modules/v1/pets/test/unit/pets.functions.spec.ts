import { petWhere, toPetsSummary } from '@/modules/v1/pets/pets.functions';

describe('petWhere', () => {
  it('combina busca por pet ou tutor com os filtros', () => {
    expect(
      petWhere({ search: 'rex', species: 'DOG', ownerId: 'owner-1' }),
    ).toEqual({
      species: 'DOG',
      ownerId: 'owner-1',
      OR: [
        { name: { contains: 'rex', mode: 'insensitive' } },
        { owner: { name: { contains: 'rex', mode: 'insensitive' } } },
      ],
    });
  });
});

describe('toPetsSummary', () => {
  it('espécie sem pets aparece com zero', () => {
    expect(
      toPetsSummary([
        { species: 'DOG', _count: { _all: 3 } },
        { species: 'CAT', _count: { _all: 1 } },
      ]),
    ).toEqual({ total: 4, bySpecies: { DOG: 3, CAT: 1, OTHER: 0 } });
  });
});
