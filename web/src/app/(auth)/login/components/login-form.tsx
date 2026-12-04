'use client';

import Link from 'next/link';
import { LockIcon, MailIcon } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FormAlert } from '@/components/form/form-alert';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { FieldGroup } from '@/components/ui/field';
import { applyApiErrors } from '@/utils/form-errors';
import { AuthCard } from '@/app/(auth)/components/auth-card';
import { EMPTY_LOGIN_FORM, LOGIN_FIELDS } from '@/app/(auth)/utils/constants';
import { useLogin, useMascotMood } from '@/app/(auth)/utils/functions';
import { loginFormSchema } from '@/app/(auth)/utils/schemas';
import type { LoginFormValues } from '@/app/(auth)/utils/types';

export function LoginForm() {
  const login = useLogin();
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: EMPTY_LOGIN_FORM,
  });

  const { mood, formProps, onPasswordVisibilityChange } = useMascotMood(
    Object.keys(form.formState.errors).length > 0,
  );

  const onSubmit = form.handleSubmit((values) =>
    login.mutateAsync(values).catch((error: unknown) => {
      applyApiErrors(error, form.setError, LOGIN_FIELDS);
    }),
  );

  return (
    <AuthCard
      mood={mood}
      title="Bem-vindo ao PetzIn"
      description="Entre para cuidar dos hóspedes do hotel."
    >
      <form onSubmit={onSubmit} noValidate {...formProps}>
        <FieldGroup>
          <FormAlert message={form.formState.errors.root?.server?.message} />
          <TextField
            control={form.control}
            name="email"
            label="E-mail"
            type="email"
            autoComplete="email"
            placeholder="voce@exemplo.com"
            icon={MailIcon}
            className="h-11"
            autoFocus
          />
          <TextField
            control={form.control}
            name="password"
            label="Senha"
            type="password"
            icon={LockIcon}
            onVisibilityChange={onPasswordVisibilityChange}
            autoComplete="current-password"
            placeholder="Digite sua senha"
            className="h-11"
          />
          <Button
            type="submit"
            disabled={login.isPending}
            size="lg"
            className="h-11 w-full text-base"
          >
            {login.isPending ? 'Entrando…' : 'Entrar'}
          </Button>
          <p className="text-muted-foreground text-center text-sm">
            Ainda não tem conta?{' '}
            <Link
              href="/register"
              className="text-primary font-medium underline-offset-4 hover:underline"
            >
              Criar conta
            </Link>
          </p>
        </FieldGroup>
      </form>
    </AuthCard>
  );
}
