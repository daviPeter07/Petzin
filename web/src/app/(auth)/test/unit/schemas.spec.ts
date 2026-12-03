import { describe, expect, it } from 'vitest';
import {
  loginFormSchema,
  registerFormSchema,
} from '@/app/(auth)/utils/schemas';

describe('loginFormSchema', () => {
  it('remove espaços nas pontas do e-mail', () => {
    const result = loginFormSchema.parse({
      email: '  ana@petzin.com ',
      password: 'x',
    });
    expect(result.email).toBe('ana@petzin.com');
  });

  it('recusa e-mail inválido', () => {
    const result = loginFormSchema.safeParse({ email: 'ana', password: 'x' });
    expect(result.success).toBe(false);
  });
});

describe('registerFormSchema', () => {
  const valid = {
    name: 'Ana Souza',
    email: 'ana@petzin.com',
    password: 'senha-segura',
    confirmPassword: 'senha-segura',
  };

  it('aceita um cadastro válido', () => {
    expect(registerFormSchema.safeParse(valid).success).toBe(true);
  });

  it('aponta a confirmação quando as senhas não conferem', () => {
    const result = registerFormSchema.safeParse({
      ...valid,
      confirmPassword: 'outra-senha',
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(['confirmPassword']);
  });

  it('respeita os limites de senha da API', () => {
    const tooLong = 'a'.repeat(73);
    expect(
      registerFormSchema.safeParse({
        ...valid,
        password: '1234567',
        confirmPassword: '1234567',
      }).success,
    ).toBe(false);
    expect(
      registerFormSchema.safeParse({
        ...valid,
        password: tooLong,
        confirmPassword: tooLong,
      }).success,
    ).toBe(false);
  });
});
