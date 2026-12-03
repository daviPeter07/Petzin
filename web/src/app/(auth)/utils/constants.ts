import type { LoginFormValues, RegisterFormValues } from './types';

export const AUTH_LIMITS = {
  nameLength: 120,
  emailLength: 160,
  passwordMinLength: 8,
  passwordMaxLength: 72,
} as const;

export const EMPTY_LOGIN_FORM: LoginFormValues = { email: '', password: '' };

export const EMPTY_REGISTER_FORM: RegisterFormValues = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
};

export const LOGIN_FIELDS = ['email', 'password'] as const;
export const REGISTER_FIELDS = ['name', 'email', 'password'] as const;
