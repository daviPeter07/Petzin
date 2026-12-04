import { describe, expect, it } from 'vitest';
import { navigation } from '@/constants/navigation';
import { groupNavigation, isAtHref } from '@/utils/navigation';

describe('isAtHref', () => {
  it('o painel só fica ativo na raiz', () => {
    expect(isAtHref('/', '/')).toBe(true);
    expect(isAtHref('/pets', '/')).toBe(false);
  });

  it('a página de detalhe mantém a tela ativa', () => {
    expect(isAtHref('/pets/abc', '/pets')).toBe(true);
    expect(isAtHref('/petshop', '/pets')).toBe(false);
  });
});

describe('groupNavigation', () => {
  it('junta itens seguidos do mesmo grupo', () => {
    expect(
      groupNavigation(navigation).map((section) => [
        section.group,
        section.items.map((item) => item.key),
      ]),
    ).toEqual([
      [undefined, ['dashboard', 'reservations']],
      ['registrations', ['owners', 'pets']],
      ['hotel', ['kennels', 'settings']],
    ]);
  });
});
