'use client';

import { useState, type FocusEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useStartSession } from '@/hooks/use-auth';
import type { RegisterPayload } from '@/schemas/user';
import { authService } from '@/services/auth';
import type { MascotMood, RegisterFormValues } from './types';

export function safeRedirectPath(next: string | null) {
  return next?.startsWith('/') && !next.startsWith('//') ? next : '/';
}

// Read on submit, not on render: the form needs no Suspense and ships complete in the HTML.
function useRedirectAfterLogin() {
  return useStartSession(() =>
    safeRedirectPath(new URLSearchParams(window.location.search).get('next')),
  );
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

function focusedFieldName(target: EventTarget) {
  if (target instanceof HTMLInputElement) return target.name;
  if (target instanceof HTMLElement) {
    return (
      target.closest('[data-slot="password-input"]')?.querySelector('input')
        ?.name ?? ''
    );
  }
  return '';
}

export function useMascotMood(hasError: boolean) {
  const [focusedField, setFocusedField] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);

  const onPasswordField = /password/i.test(focusedField);
  let mood: MascotMood = 'idle';
  if (onPasswordField) mood = passwordVisible ? 'peeking' : 'hiding';
  else if (hasError) mood = 'sad';
  else if (focusedField) mood = 'watching';

  const formProps = {
    onFocus: (event: FocusEvent<HTMLFormElement>) =>
      setFocusedField(focusedFieldName(event.target)),
    onBlur: (event: FocusEvent<HTMLFormElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget)) {
        setFocusedField('');
      }
    },
  };

  return { mood, formProps, onPasswordVisibilityChange: setPasswordVisible };
}
