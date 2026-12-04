import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Loading from '@/app/(app)/loading';
import DashboardLoading from '@/app/(app)/(dashboard)/loading';

describe('loading.tsx', () => {
  it('o padrão do grupo se anuncia como carregando', () => {
    render(<Loading />);

    const region = screen.getByRole('status', { name: 'Carregando página' });
    expect(region).toHaveAttribute('aria-busy', 'true');
  });

  it('o painel mostra quatro indicadores e quatro gráficos de esqueleto', () => {
    const { container } = render(<DashboardLoading />);

    expect(
      screen.getByRole('status', { name: 'Carregando painel' }),
    ).toBeVisible();
    expect(container.querySelectorAll('[data-slot="card"]')).toHaveLength(8);
  });
});
