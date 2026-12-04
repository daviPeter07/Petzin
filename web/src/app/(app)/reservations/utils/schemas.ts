import { z } from 'zod';
import { VALIDATION_MESSAGES as MESSAGES } from '@/constants/validation-messages';
import { MAX_NIGHTS, MAX_PETS_PER_KENNEL } from '@/constants/reservation';
import { nightsBetween } from '@/utils/calendar-date';
import { DATE_RULE_MESSAGES, PETS_RULE_MESSAGES } from './constants';

type ReservationRules = {
  /** Today at the hotel, from the API; unknown while it loads, and then the API does the check. */
  today?: string;
  /** Whether the pet's species may share a kennel (dogs); undefined while unknown. */
  canShare: (petId: string) => boolean | undefined;
};

/** The API checks the same rules; validating here only saves a round trip. */
export function reservationFormSchema({ today, canShare }: ReservationRules) {
  return z
    .object({
      ownerId: z.string().min(1, MESSAGES.chooseOption),
      petIds: z.array(z.string()),
      checkIn: z.iso.date(MESSAGES.invalidDate),
      checkOut: z.iso.date(MESSAGES.invalidDate),
    })
    .superRefine(({ petIds, checkIn, checkOut }, ctx) => {
      if (petIds.length === 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['petIds'],
          message: PETS_RULE_MESSAGES.none,
        });
      } else if (petIds.length > MAX_PETS_PER_KENNEL) {
        ctx.addIssue({
          code: 'custom',
          path: ['petIds'],
          message: PETS_RULE_MESSAGES.tooMany,
        });
      } else if (
        petIds.length === 2 &&
        petIds.some((id) => canShare(id) === false)
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['petIds'],
          message: PETS_RULE_MESSAGES.onlyDogs,
        });
      }

      if (today && checkIn < today) {
        ctx.addIssue({
          code: 'custom',
          path: ['checkIn'],
          message: DATE_RULE_MESSAGES.past,
        });
      }
      const nights = nightsBetween(checkIn, checkOut);
      if (nights <= 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['checkOut'],
          message: DATE_RULE_MESSAGES.order,
        });
      } else if (nights > MAX_NIGHTS) {
        ctx.addIssue({
          code: 'custom',
          path: ['checkOut'],
          message: DATE_RULE_MESSAGES.tooLong,
        });
      }
    });
}
