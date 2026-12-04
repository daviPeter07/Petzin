import { z } from 'zod';
import { VALIDATION_MESSAGES as MESSAGES } from '@/constants/validation-messages';
import { parseCurrencyInput } from '@/utils/form-fields';
import { MAX_DAILY_RATE_CENTS } from './constants';

const cents = (value: string) =>
  Math.round(Number(parseCurrencyInput(value)) * 100);

export const dailyRateFormSchema = z.object({
  amount: z
    .string()
    .min(1, MESSAGES.required)
    .refine((value) => cents(value) > 0, MESSAGES.invalidAmount)
    .refine(
      (value) => cents(value) <= MAX_DAILY_RATE_CENTS,
      'Valor alto demais para uma diária.',
    ),
});
