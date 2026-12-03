import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { withNuqsTestingAdapter } from 'nuqs/adapters/testing';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LoginForm } from '@/app/(auth)/login/components/login-form';

const replace = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace, refresh: vi.fn() }),
}));

function renderLoginForm(searchParams = '') {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });
  const NuqsAdapter = withNuqsTestingAdapter({ searchParams });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <NuqsAdapter>{children}</NuqsAdapter>
    </QueryClientProvider>
  );
  return render(<LoginForm />, { wrapper });
}

function mockFetch(status: number, body: unknown) {
  const fetchMock = vi
    .fn()
    .mockResolvedValue(new Response(JSON.stringify(body), { status }));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

async function submit(email: string, password: string) {
  await userEvent.type(screen.getByLabelText('E-mail'), email);
  await userEvent.type(screen.getByLabelText('Senha'), password);
  await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
}

const sessionResponse = {
  user: { id: '1', name: 'Ana Souza', email: 'ana@petzin.com' },
};

afterEach(() => {
  vi.unstubAllGlobals();
  replace.mockReset();
});

describe('LoginForm', () => {
  it('valida os campos antes de chamar a API', async () => {
    const fetchMock = mockFetch(200, {});
    renderLoginForm();

    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    await screen.findAllByText('Campo obrigatório.');
    expect(screen.getAllByText('Campo obrigatório.')).toHaveLength(2);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('mostra a mensagem da API quando as credenciais são inválidas', async () => {
    mockFetch(401, {
      statusCode: 401,
      code: 'UNAUTHORIZED',
      message: 'Credenciais inválidas.',
      path: '/api/v1/auth/login',
      timestamp: '2026-12-03T00:00:00.000Z',
    });
    renderLoginForm();

    await submit('ana@petzin.com', 'senha-errada');

    expect(
      await screen.findByText('Credenciais inválidas.'),
    ).toBeInTheDocument();
    expect(replace).not.toHaveBeenCalled();
  });

  it('volta para a página de origem depois do login', async () => {
    mockFetch(200, sessionResponse);
    renderLoginForm('?next=/reservations');

    await submit('ana@petzin.com', 'senha-segura');

    await vi.waitFor(() =>
      expect(replace).toHaveBeenCalledWith('/reservations'),
    );
  });

  it('ignora destino externo no parâmetro next', async () => {
    mockFetch(200, sessionResponse);
    renderLoginForm('?next=//site-malicioso.com');

    await submit('ana@petzin.com', 'senha-segura');

    await vi.waitFor(() => expect(replace).toHaveBeenCalledWith('/'));
  });
});
