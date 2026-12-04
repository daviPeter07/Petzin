import {
  ownerOrderBy,
  ownerSearchWhere,
} from '@/modules/v1/owners/owners.functions';

describe('ownerSearchWhere', () => {
  it('sem busca, não filtra', () => {
    expect(ownerSearchWhere(undefined)).toEqual({});
  });

  it('texto busca só no nome', () => {
    expect(ownerSearchWhere('carlos')).toEqual({
      OR: [{ name: { contains: 'carlos', mode: 'insensitive' } }],
    });
  });

  it('telefone mascarado busca pelos dígitos', () => {
    expect(ownerSearchWhere('(92) 9912')).toEqual({
      OR: [
        { name: { contains: '(92) 9912', mode: 'insensitive' } },
        { phone: { contains: '929912' } },
      ],
    });
  });
});

describe('ownerOrderBy', () => {
  it('sem sort, os mais recentes primeiro', () => {
    expect(ownerOrderBy(undefined)[0]).toEqual({ createdAt: 'desc' });
  });

  it('ordena pela quantidade de pets', () => {
    expect(ownerOrderBy('petsCount', 'desc')[0]).toEqual({
      pets: { _count: 'desc' },
    });
  });
});
