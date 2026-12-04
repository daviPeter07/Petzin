import {
  petWhere,
  toPetResponse,
  toPetsSummary,
} from '@/modules/v1/pets/pets.functions';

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

describe('toPetResponse', () => {
  const pet = {
    id: 'pet-1',
    name: 'Rex',
    species: 'DOG' as const,
    breed: null,
    owner: { id: 'owner-1', name: 'Carlos', phone: '11999999999' },
    createdAt: new Date('2026-12-04T13:00:00Z'),
  };
  const photoUrl = (key: string) => `http://localhost:9000/petzin/${key}`;

  it('troca a chave da foto pela URL pública', () => {
    expect(
      toPetResponse({ ...pet, photoKey: 'pets/pet-1/a.webp' }, photoUrl),
    ).toMatchObject({
      photoUrl: 'http://localhost:9000/petzin/pets/pet-1/a.webp',
    });
  });

  it('sem foto, photoUrl é null e a chave não vaza', () => {
    const response = toPetResponse({ ...pet, photoKey: null }, photoUrl);
    expect(response.photoUrl).toBeNull();
    expect(response).not.toHaveProperty('photoKey');
  });
});
