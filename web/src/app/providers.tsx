'use client';

import type { ReactNode } from 'react';
import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { isApiError } from '@/schemas/base';

const GUEST_PATHS = ['/login', '/register'];

// O route handler já apagou os cookies; recarregar faz o proxy levar ao login com `next`.
function reloadOnExpiredSession(error: unknown) {
  const isGuestPage = GUEST_PATHS.includes(window.location.pathname);
  if (isApiError(error) && error.status === 401 && !isGuestPage) {
    window.location.reload();
  }
}

function createQueryClient() {
  return new QueryClient({
    queryCache: new QueryCache({ onError: reloadOnExpiredSession }),
    mutationCache: new MutationCache({
      onError: reloadOnExpiredSession,
    }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: (failureCount, error) =>
          !(isApiError(error) && error.status < 500) && failureCount < 2,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

function getQueryClient() {
  if (typeof window === 'undefined') return createQueryClient();
  browserQueryClient ??= createQueryClient();
  return browserQueryClient;
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <QueryClientProvider client={getQueryClient()}>
        <NuqsAdapter>
          <TooltipProvider>{children}</TooltipProvider>
          <Toaster richColors position="bottom-right" />
        </NuqsAdapter>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
