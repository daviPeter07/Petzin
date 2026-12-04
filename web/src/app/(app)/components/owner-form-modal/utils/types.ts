import type { z } from 'zod';
import type { ownerWithPetSchema } from './schemas';

/** The pets are only filled when the owner is created with them. */
export type OwnerFormValues = z.input<typeof ownerWithPetSchema>;
