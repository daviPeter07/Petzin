import { z } from 'zod';
import { VALIDATION_MESSAGES as MESSAGES } from '@/constants/validation-messages';
import { maxLengthMessage } from '@/utils/validation';
import { PET_FIELD_LIMITS } from './constants';

/** A pet's own fields; the pet form adds the owner, the owner form fills it in its second step. */
export const petFieldsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, MESSAGES.required)
    .max(
      PET_FIELD_LIMITS.nameLength,
      maxLengthMessage(PET_FIELD_LIMITS.nameLength),
    ),
  speciesId: z.string().min(1, MESSAGES.chooseOption),
  breed: z
    .string()
    .trim()
    .max(
      PET_FIELD_LIMITS.breedLength,
      maxLengthMessage(PET_FIELD_LIMITS.breedLength),
    ),
});
