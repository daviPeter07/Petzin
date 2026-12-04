import type { z } from 'zod';
import type { ownerFormSchema } from './schemas';

export type OwnerFormValues = z.input<typeof ownerFormSchema>;
