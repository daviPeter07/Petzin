import { describe, expect, it } from 'vitest';
import { matchesSearch, normalizeSearchText } from '@/utils/search-text';

describe('busca sem acento', () => {
  it('ignora acentos, maiúsculas e espaços nas pontas', () => {
    expect(normalizeSearchText('  João Conceição ')).toBe('joao conceicao');
  });

  it('encontra o texto independente da grafia', () => {
    expect(matchesSearch('João da Silva', 'joao')).toBe(true);
    expect(matchesSearch('Bolinha', 'rex')).toBe(false);
  });

  it('busca vazia não encontra nada', () => {
    expect(matchesSearch('Rex', '  ')).toBe(false);
  });
});
