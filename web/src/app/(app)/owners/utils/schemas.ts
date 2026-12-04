import { z } from 'zod';
import { VALIDATION_MESSAGES as MESSAGES } from '@/constants/validation-messages';
import { localPhoneDigits } from '@/utils/phone';
import { maxLengthMessage } from '@/utils/validation';
import { OWNER_LIMITS } from './constants';

export const ownerFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, MESSAGES.required)
    .max(OWNER_LIMITS.nameLength, maxLengthMessage(OWNER_LIMITS.nameLength)),
  phone: z
    .string()
    .min(1, MESSAGES.required)
    .refine((value) => {
      const digits = localPhoneDigits(value);
      return digits.length >= 10 && digits.length <= 11;
    }, MESSAGES.invalidPhone),
});
