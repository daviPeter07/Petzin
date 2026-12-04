'use client';

import Link from 'next/link';
import { LockIcon, MailIcon, UserIcon } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FormAlert } from '@/components/form/form-alert';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { FieldGroup } from '@/components/ui/field';
import { applyApiErrors } from '@/utils/form-errors';
import { AuthCard } from '@/app/(auth)/components/auth-card';
import {
  EMPTY_REGISTER_FORM,
  REGISTER_FIELDS,
} from '@/app/(auth)/utils/constants';
import {
  toRegisterPayload,
  useMascotMood,
  useRegister,
} from '@/app/(auth)/utils/functions';
import { registerFormSchema } from '@/app/(auth)/utils/schemas';
import type { RegisterFormValues } from '@/app/(auth)/utils/types';

export function RegisterForm() {
  const register = useRegister();
  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: EMPTY_REGISTER_FORM,
  });

  const { mood, formProps, onPasswordVisibilityChange } = useMascotMood(
    Object.keys(form.formState.errors).length > 0,
  );

  const onSubmit = form.handleSubmit((values) =>
    register.mutateAsync(toRegisterPayload(values)).catch((error: unknown) => {
      applyApiErrors(error, form.setError, REGISTER_FIELDS);
    }),
  );

  return (
    <AuthCard
      mood={mood}
      title="Criar conta no PetzIn"
      description="Toda conta tem acesso completo ao painel do hotel."
    >
      <form onSubmit={onSubmit} noValidate {...formProps}>
        <FieldGroup>
          <FormAlert message={form.formState.errors.root?.server?.message} />
          <TextField
            control={form.control}
            name="name"
            label="Nome"
            autoComplete="name"
            placeholder="Seu nome completo"
            icon={UserIcon}
            className="h-11"
            autoFocus
          />
          <TextField
            control={form.control}
            name="email"
            label="E-mail"
            type="email"
            autoComplete="email"
            placeholder="voce@exemplo.com"
            icon={MailIcon}
            className="h-11"
          />
          <TextField
            control={form.control}
            name="password"
            label="Senha"
            type="password"
            icon={LockIcon}
            onVisibilityChange={onPasswordVisibilityChange}
            autoComplete="new-password"
            placeholder="Crie uma senha"
            className="h-11"
            description="Pelo menos 8 caracteres."
          />
          <TextField
            control={form.control}
            name="confirmPassword"
            label="Confirme a senha"
            type="password"
            icon={LockIcon}
            onVisibilityChange={onPasswordVisibilityChange}
            autoComplete="new-password"
            placeholder="Repita a senha"
            className="h-11"
          />
          <Button
            type="submit"
            disabled={register.isPending}
            size="lg"
            className="h-11 w-full text-base"
          >
            {register.isPending ? 'Criando conta…' : 'Criar conta'}
          </Button>
          <p className="text-muted-foreground text-center text-sm">
            Já tem conta?{' '}
            <Link
              href="/login"
              className="text-primary font-medium underline-offset-4 hover:underline"
            >
              Entrar
            </Link>
          </p>
        </FieldGroup>
      </form>
    </AuthCard>
  );
}
