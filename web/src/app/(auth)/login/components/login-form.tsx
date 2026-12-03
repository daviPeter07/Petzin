'use client';

import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FormAlert } from '@/components/form/form-alert';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { FieldGroup } from '@/components/ui/field';
import { applyApiErrors } from '@/utils/form-errors';
import { EMPTY_LOGIN_FORM, LOGIN_FIELDS } from '@/app/(auth)/utils/constants';
import { useLogin } from '@/app/(auth)/utils/functions';
import { loginFormSchema } from '@/app/(auth)/utils/schemas';
import type { LoginFormValues } from '@/app/(auth)/utils/types';

export function LoginForm() {
  const login = useLogin();
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: EMPTY_LOGIN_FORM,
  });

  const onSubmit = form.handleSubmit((values) =>
    login.mutateAsync(values).catch((error: unknown) => {
      applyApiErrors(error, form.setError, LOGIN_FIELDS);
    }),
  );

  return (
    <form onSubmit={onSubmit} noValidate>
      <FieldGroup>
        <FormAlert message={form.formState.errors.root?.server?.message} />
        <TextField
          control={form.control}
          name="email"
          label="E-mail"
          type="email"
          autoComplete="email"
          autoFocus
        />
        <TextField
          control={form.control}
          name="password"
          label="Senha"
          type="password"
          autoComplete="current-password"
        />
        <Button type="submit" disabled={login.isPending} className="w-full">
          {login.isPending ? 'Entrando…' : 'Entrar'}
        </Button>
        <p className="text-muted-foreground text-center text-sm">
          Ainda não tem conta?{' '}
          <Link href="/register" className="text-foreground underline">
            Criar conta
          </Link>
        </p>
      </FieldGroup>
    </form>
  );
}
