'use client';

import { useMutation } from '@tanstack/react-query';
import { parseAsString, useQueryState } from 'nuqs';
import { useStartSession } from '@/hooks/use-auth';
import type { RegisterPayload } from '@/schemas/user';
import { authService } from '@/services/auth';
import type { RegisterFormValues } from './types';

export function safeRedirectPath(next: string | null) {
  return next?.startsWith('/') && !next.startsWith('//') ? next : '/';
}

function useRedirectAfterLogin() {
  const [next] = useQueryState('next', parseAsString);
  return useStartSession(safeRedirectPath(next));
}

export function useLogin() {
  const startSession = useRedirectAfterLogin();
  return useMutation({
    mutationFn: authService.login,
    onSuccess: startSession,
  });
}

export function useRegister() {
  const startSession = useRedirectAfterLogin();
  return useMutation({
    mutationFn: authService.register,
    onSuccess: startSession,
  });
}

export function toRegisterPayload({
  name,
  email,
  password,
}: RegisterFormValues): RegisterPayload {
  return { name, email, password };
}
