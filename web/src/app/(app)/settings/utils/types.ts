import type { z } from 'zod';
import type { dailyRateFormSchema } from './schemas';

export type DailyRateFormValues = z.input<typeof dailyRateFormSchema>;
