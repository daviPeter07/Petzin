import { z } from 'zod';
import { VALIDATION_MESSAGES as MESSAGES } from '@/constants/validation-messages';
import { HEALTH_RECORD_TYPES } from '@/schemas/health-record';
import { PET_SPECIES } from '@/schemas/pet';
import { maxLengthMessage } from '@/utils/validation';
import { PET_LIMITS } from './constants';

const option = <T extends readonly [string, ...string[]]>(values: T) =>
  z
    .union([z.enum(values), z.literal('')])
    .refine(Boolean, MESSAGES.chooseOption);

export const petFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, MESSAGES.required)
    .max(PET_LIMITS.nameLength, maxLengthMessage(PET_LIMITS.nameLength)),
  species: option(PET_SPECIES),
  breed: z
    .string()
    .trim()
    .max(PET_LIMITS.breedLength, maxLengthMessage(PET_LIMITS.breedLength)),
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
