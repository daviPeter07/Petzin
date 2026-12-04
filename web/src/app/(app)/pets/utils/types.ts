import type { z } from 'zod';
import type { healthRecordFormSchema, petFormSchema } from './schemas';

export type PetFormValues = z.input<typeof petFormSchema>;
export type HealthRecordFormValues = z.input<typeof healthRecordFormSchema>;
