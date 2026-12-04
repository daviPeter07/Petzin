import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import {
  QuickCreateButton,
  QuickCreateFab,
} from '@/components/layout/quick-create';

describe('QuickCreate', () => {
  it('o botão do cabeçalho abre todos os cadastros', async () => {
    render(<QuickCreateButton />);

    await userEvent.click(screen.getByRole('button', { name: 'Novo' }));

    const items = await screen.findAllByRole('menuitem');
    expect(
      items.map((item) => [item.textContent, item.getAttribute('href')]),
    ).toEqual([
      ['Nova reservaTutor, pets e período', '/reservations?action=create'],
      ['Novo tutorNome e telefone', '/owners?action=create'],
      ['Novo petEspécie, raça e tutor', '/pets?action=create'],
    ]);
  });

  it('no celular, o + flutuante do painel abre o mesmo menu', async () => {
    render(<QuickCreateFab />);

    await userEvent.click(
      screen.getByRole('button', { name: 'Novo cadastro' }),
    );

    expect(await screen.findAllByRole('menuitem')).toHaveLength(3);
  });
});
