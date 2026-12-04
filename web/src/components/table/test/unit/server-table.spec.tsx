import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  ServerTable,
  type ServerColumn,
} from '@/components/table/server-table';
import type { TableState } from '@/hooks/use-table-state';
import { ApiError } from '@/schemas/base';

type Row = { id: string; name: string };

const columns: ServerColumn<Row>[] = [
  { key: 'name', header: 'Nome', cell: (row) => row.name },
];

const state = {
  page: 1,
  perPage: 10,
  sort: null,
  order: null,
  filters: {},
  hasActiveFilters: false,
  setPage: vi.fn(),
  setSort: vi.fn(),
  clearSort: vi.fn(),
  setFilter: vi.fn(),
  clearFilters: vi.fn(),
} satisfies TableState;

function renderTable(
  props: Partial<Parameters<typeof ServerTable<Row>>[0]> = {},
) {
  return render(
    <ServerTable
      title="Tutores"
      columns={columns}
      rows={[
        { id: '1', name: 'Carlos' },
        { id: '2', name: 'Ana' },
      ]}
      total={2}
      lastPage={1}
      state={state}
      itemName={(row) => row.name}
      {...props}
    />,
  );
}

describe('ServerTable', () => {
  it('mostra as ações de cada linha', async () => {
    const onView = vi.fn();
    renderTable({ onView, onEdit: vi.fn(), onDelete: vi.fn() });
    const table = screen.getByRole('table');

    await userEvent.click(
      within(table).getByRole('button', { name: 'Ver detalhes de Ana' }),
    );

    expect(onView).toHaveBeenCalledWith({ id: '2', name: 'Ana' });
    expect(
      within(table).getByRole('button', { name: 'Editar Carlos' }),
    ).toBeVisible();
  });

  it('esconde a exclusão das linhas que não permitem', () => {
    renderTable({ onDelete: vi.fn(), canDelete: (row) => row.name === 'Ana' });
    const table = screen.getByRole('table');

    expect(
      within(table).queryByRole('button', { name: 'Excluir Carlos' }),
    ).toBeNull();
    expect(
      within(table).getByRole('button', { name: 'Excluir Ana' }),
    ).toBeVisible();
  });

  it('confirma antes de excluir e mostra o erro da API no próprio diálogo', async () => {
    const onDelete = vi.fn().mockRejectedValue(
      new ApiError({
        statusCode: 409,
        code: 'OWNER_HAS_PETS',
        message: 'Este tutor tem pets cadastrados e não pode ser excluído.',
        path: '',
        timestamp: '',
      }),
    );
    renderTable({ onDelete });

    await userEvent.click(
      within(screen.getByRole('table')).getByRole('button', {
        name: 'Excluir Carlos',
      }),
    );
    await userEvent.click(
      await screen.findByRole('button', { name: 'Excluir' }),
    );

    expect(onDelete).toHaveBeenCalledWith({ id: '1', name: 'Carlos' });
    expect(
      await screen.findByText(
        'Este tutor tem pets cadastrados e não pode ser excluído.',
      ),
    ).toBeVisible();
  });

  it('resume a contagem no rodapé', () => {
    renderTable();
    expect(screen.getByText('2 registros')).toBeVisible();
  });
});
