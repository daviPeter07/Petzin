import { describe, expect, it } from 'vitest';
import { pickMobileTabs } from '@/utils/mobile-tabs';

describe('pickMobileTabs', () => {
  it('põe o painel no meio, três telas em volta e Mais no fim', () => {
    expect(
      pickMobileTabs([
        'dashboard',
        'reservations',
        'owners',
        'pets',
        'settings',
      ]),
    ).toEqual(['reservations', 'owners', 'dashboard', 'pets', 'more']);
  });

  it('com menos telas, centraliza o que houver', () => {
    expect(pickMobileTabs(['dashboard', 'reservations'])).toEqual([
      'reservations',
      'dashboard',
      'more',
    ]);
  });

  it('sem o painel, a tela mais usada vai para o meio', () => {
    expect(pickMobileTabs(['owners', 'reservations'])).toEqual([
      'owners',
      'reservations',
      'more',
    ]);
  });

  it('sem telas, mostra só o Mais', () => {
    expect(pickMobileTabs([])).toEqual(['more']);
  });
});
