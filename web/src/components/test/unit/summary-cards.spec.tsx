import { render, screen } from '@testing-library/react';
import { UsersIcon } from 'lucide-react';
import { withNuqsTestingAdapter } from 'nuqs/adapters/testing';
import { describe, expect, it, vi } from 'vitest';
import { SummaryCards } from '@/components/summary-cards';

vi.mock('next/navigation', () => ({ usePathname: () => '/owners' }));

const cards = [
  {
    key: 'withoutPets',
    label: 'Sem pets',
    value: '2',
    icon: UsersIcon,
    href: '/owners?hasPets=false',
    active: true,
  },
];

const renderWith = (searchParams: string) =>
  render(<SummaryCards cards={cards} />, {
    wrapper: withNuqsTestingAdapter({ searchParams }),
  });

describe('SummaryCards', () => {
  it('filtro igual vindo de outro lugar não acende o KPI', () => {
    renderWith('?hasPets=false');
    const link = screen.getByRole('link', { name: 'Filtrar: Sem pets' });
    expect(link).not.toHaveAttribute('aria-current');
    expect(link).toHaveAttribute(
      'href',
      '/owners?hasPets=false&kpi=withoutPets',
    );
  });

  it('acende só o KPI clicado, e clicar de novo limpa', () => {
    renderWith('?hasPets=false&kpi=withoutPets');
    const link = screen.getByRole('link', { name: 'Filtrar: Sem pets' });
    expect(link).toHaveAttribute('aria-current', 'true');
    expect(link).toHaveAttribute('href', '/owners');
  });
});
