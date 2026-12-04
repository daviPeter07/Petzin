import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from 'next-themes';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { ThemeToggle } from '@/components/layout/theme-toggle';

// jsdom has no matchMedia; next-themes reads the system theme through it.
beforeAll(() => {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
    })),
  );
});

describe('ThemeToggle', () => {
  it('alterna entre claro e escuro na tag html', async () => {
    render(
      <ThemeProvider attribute="class" defaultTheme="light">
        <ThemeToggle />
      </ThemeProvider>,
    );
    const toggle = screen.getByRole('button', {
      name: 'Alternar tema claro e escuro',
    });

    await userEvent.click(toggle);
    expect(document.documentElement).toHaveClass('dark');

    await userEvent.click(toggle);
    expect(document.documentElement).not.toHaveClass('dark');
  });
});
