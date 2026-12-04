import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { PasswordInput } from '@/components/form/password-input';

describe('PasswordInput', () => {
  it('alterna entre mostrar e ocultar a senha', async () => {
    render(<PasswordInput aria-label="Senha" defaultValue="segredo123" />);
    const input = screen.getByLabelText('Senha');

    expect(input).toHaveAttribute('type', 'password');

    await userEvent.click(
      screen.getByRole('button', { name: 'Mostrar senha' }),
    );
    expect(input).toHaveAttribute('type', 'text');

    await userEvent.click(
      screen.getByRole('button', { name: 'Ocultar senha' }),
    );
    expect(input).toHaveAttribute('type', 'password');
  });
});
