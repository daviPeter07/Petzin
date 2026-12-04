import type { z } from 'zod';
import type { reservationFormSchema } from './schemas';

export type ReservationFormValues = z.input<
  ReturnType<typeof reservationFormSchema>
>;
