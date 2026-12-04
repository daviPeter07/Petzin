import { render, screen } from '@testing-library/react';
import { withNuqsTestingAdapter } from 'nuqs/adapters/testing';
import { describe, expect, it } from 'vitest';
import { DashboardContent } from '@/app/(app)/(dashboard)/components/dashboard-content';
import { EMPTY_DASHBOARD } from '@/app/(app)/(dashboard)/utils/constants';

function renderDashboard(searchParams = '') {
  return render(<DashboardContent data={EMPTY_DASHBOARD} />, {
    wrapper: withNuqsTestingAdapter({ searchParams }),
  });
}

describe('DashboardContent', () => {
  it('mostra estados vazios enquanto não há reservas', () => {
    renderDashboard();

    expect(screen.getByText('Nenhuma reserva neste período')).toBeVisible();
    expect(screen.getByText('Sem dados de ocupação')).toBeVisible();
    expect(screen.getByText('Ainda não há histórico')).toBeVisible();
    expect(screen.getByText('Nenhuma hospedagem ainda')).toBeVisible();
  });

  it('mostra os indicadores zerados, sem comparação inventada', () => {
    renderDashboard();

    expect(screen.getByText('R$ 0,00')).toBeVisible();
    expect(screen.getAllByText('Sem período anterior')).toHaveLength(2);
  });

  it('leva para a tela de nova reserva pelo botão e pelo + flutuante', () => {
    renderDashboard();

    const links = screen.getAllByRole('link', { name: 'Nova reserva' });
    expect(links).toHaveLength(2);
    links.forEach((link) =>
      expect(link).toHaveAttribute('href', '/reservations?action=create'),
    );
  });

  it('usa o período da URL na descrição do gráfico', () => {
    renderDashboard('?period=7');

    expect(screen.getByText(/últimos 7 dias/)).toBeVisible();
  });
});
