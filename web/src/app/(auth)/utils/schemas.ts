import { z } from 'zod';
import { VALIDATION_MESSAGES as MESSAGES } from '@/constants/validation-messages';
import { maxLengthMessage, minLengthMessage } from '@/utils/validation';
import { AUTH_LIMITS } from './constants';

const email = z
  .string()
  .trim()
  .min(1, MESSAGES.required)
  .max(AUTH_LIMITS.emailLength, maxLengthMessage(AUTH_LIMITS.emailLength))
  .pipe(z.email(MESSAGES.invalidEmail));

export const loginFormSchema = z.object({
  email,
  password: z.string().min(1, MESSAGES.required),
});

export const registerFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, MESSAGES.required)
      .max(AUTH_LIMITS.nameLength, maxLengthMessage(AUTH_LIMITS.nameLength)),
    email,
    password: z
      .string()
      .min(
        AUTH_LIMITS.passwordMinLength,
        minLengthMessage(AUTH_LIMITS.passwordMinLength),
      )
      .max(
        AUTH_LIMITS.passwordMaxLength,
        maxLengthMessage(AUTH_LIMITS.passwordMaxLength),
      ),
    confirmPassword: z.string().min(1, MESSAGES.required),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'As senhas não conferem.',
  });
