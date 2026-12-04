import {
  petWhere,
  toPetResponse,
  toPetsSummary,
} from '@/modules/v1/pets/pets.functions';

describe('petWhere', () => {
  it('combina busca por pet ou tutor com os filtros', () => {
    expect(
      petWhere({ search: 'rex', speciesId: 'dog', ownerId: 'owner-1' }),
    ).toEqual({
      speciesId: 'dog',
      ownerId: 'owner-1',
      OR: [
        { name: { contains: 'rex', mode: 'insensitive' } },
        { owner: { name: { contains: 'rex', mode: 'insensitive' } } },
      ],
    });
  });
});

describe('toPetsSummary', () => {
  it('lista as espécies da mais comum para a menos comum', () => {
    expect(
      toPetsSummary(
        [
          { speciesId: 'cat', _count: { _all: 1 } },
          { speciesId: 'dog', _count: { _all: 3 } },
        ],
        [
          { id: 'dog', name: 'Cachorro' },
          { id: 'cat', name: 'Gato' },
        ],
      ),
    ).toEqual({
      total: 4,
      bySpecies: [
        { species: { id: 'dog', name: 'Cachorro' }, pets: 3 },
        { species: { id: 'cat', name: 'Gato' }, pets: 1 },
      ],
    });
  });
});

describe('toPetResponse', () => {
  const pet = {
    id: 'pet-1',
    name: 'Rex',
    species: { id: 'dog', name: 'Cachorro', canShareKennel: true },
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
