import { z } from 'zod';
import { VALIDATION_MESSAGES as MESSAGES } from '@/constants/validation-messages';
import { HEALTH_RECORD_TYPES } from '@/schemas/health-record';
import { maxLengthMessage } from '@/utils/validation';
import { petFieldsSchema } from '@/app/(app)/utils/schemas';
import { PET_LIMITS } from './constants';

const option = <T extends readonly [string, ...string[]]>(values: T) =>
  z
    .union([z.enum(values), z.literal('')])
    .refine(Boolean, MESSAGES.chooseOption);

export const petFormSchema = petFieldsSchema.extend({
  ownerId: z.string().min(1, MESSAGES.chooseOption),
});

export const healthRecordFormSchema = z.object({
  type: option(HEALTH_RECORD_TYPES),
  recordedOn: z.iso.date(MESSAGES.invalidDate),
  description: z
    .string()
    .trim()
    .min(1, MESSAGES.required)
    .max(
      PET_LIMITS.descriptionLength,
      maxLengthMessage(PET_LIMITS.descriptionLength),
    ),
});
