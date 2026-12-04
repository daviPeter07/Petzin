import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { withNuqsTestingAdapter } from 'nuqs/adapters/testing';
import { describe, expect, it, vi } from 'vitest';
import { PeriodFilter } from '@/components/filters/period-filter';

function renderFilter(searchParams = '') {
  const onUrlUpdate = vi.fn();
  render(<PeriodFilter />, {
    wrapper: withNuqsTestingAdapter({ searchParams, onUrlUpdate }),
  });
  return { onUrlUpdate };
}

describe('PeriodFilter', () => {
  it('começa em 30 dias quando a URL não traz período', () => {
    renderFilter();

    expect(screen.getByRole('combobox', { name: 'Período' })).toHaveTextContent(
      'Últimos 30 dias',
    );
  });

  it('lê o período da URL', () => {
    renderFilter('?period=90');

    expect(screen.getByRole('combobox', { name: 'Período' })).toHaveTextContent(
      'Últimos 90 dias',
    );
  });

  it('grava a escolha na URL', async () => {
    const { onUrlUpdate } = renderFilter();

    await userEvent.click(screen.getByRole('combobox', { name: 'Período' }));
    await userEvent.click(
      await screen.findByRole('option', { name: 'Últimos 7 dias' }),
    );

    await vi.waitFor(() => expect(onUrlUpdate).toHaveBeenCalled());
    expect(onUrlUpdate.mock.calls.at(-1)?.[0].searchParams.get('period')).toBe(
      '7',
    );
  });
});
