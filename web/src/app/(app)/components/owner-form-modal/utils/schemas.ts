import { z } from 'zod';
import { VALIDATION_MESSAGES as MESSAGES } from '@/constants/validation-messages';
import { localPhoneDigits } from '@/utils/phone';
import { maxLengthMessage } from '@/utils/validation';
import { petFieldsSchema } from '@/app/(app)/utils/schemas';
import { OWNER_LIMITS, OWNER_MAX_PETS } from './constants';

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

/** A new owner comes with at least one pet: nobody registers an owner without one. */
export const ownerWithPetSchema = ownerFormSchema.extend({
  pets: z.array(petFieldsSchema).min(1).max(OWNER_MAX_PETS),
});
