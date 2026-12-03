'use client';

import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FormAlert } from '@/components/form/form-alert';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { FieldGroup } from '@/components/ui/field';
import { applyApiErrors } from '@/utils/form-errors';
import {
  EMPTY_REGISTER_FORM,
  REGISTER_FIELDS,
} from '@/app/(auth)/utils/constants';
import { toRegisterPayload, useRegister } from '@/app/(auth)/utils/functions';
import { registerFormSchema } from '@/app/(auth)/utils/schemas';
import type { RegisterFormValues } from '@/app/(auth)/utils/types';

export function RegisterForm() {
  const register = useRegister();
  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: EMPTY_REGISTER_FORM,
  });

  const onSubmit = form.handleSubmit((values) =>
    register.mutateAsync(toRegisterPayload(values)).catch((error: unknown) => {
      applyApiErrors(error, form.setError, REGISTER_FIELDS);
    }),
  );

  return (
    <form onSubmit={onSubmit} noValidate>
      <FieldGroup>
        <FormAlert message={form.formState.errors.root?.server?.message} />
        <TextField
          control={form.control}
          name="name"
          label="Nome"
          autoComplete="name"
          autoFocus
        />
        <TextField
          control={form.control}
          name="email"
          label="E-mail"
          type="email"
          autoComplete="email"
        />
        <TextField
          control={form.control}
          name="password"
          label="Senha"
          type="password"
          autoComplete="new-password"
          description="Pelo menos 8 caracteres."
        />
        <TextField
          control={form.control}
          name="confirmPassword"
          label="Confirme a senha"
          type="password"
          autoComplete="new-password"
        />
        <Button type="submit" disabled={register.isPending} className="w-full">
          {register.isPending ? 'Criando conta…' : 'Criar conta'}
        </Button>
        <p className="text-muted-foreground text-center text-sm">
          Já tem conta?{' '}
          <Link href="/login" className="text-foreground underline">
            Entrar
          </Link>
        </p>
      </FieldGroup>
    </form>
  );
}
