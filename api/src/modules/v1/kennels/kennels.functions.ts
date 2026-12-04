import type { KennelStatus } from './kennels.constants';
import type { KennelStay } from './types/kennel-response.type';

type StayDates = Pick<KennelStay, 'checkIn' | 'checkOut'>;

/** Splits a kennel's confirmed stays that haven't ended into the one happening today and the next one. */
export function splitStays<T extends StayDates>(stays: T[], today: string) {
  const sorted = [...stays].sort((a, b) => a.checkIn.localeCompare(b.checkIn));
  return {
    current:
      sorted.find((stay) => stay.checkIn <= today && stay.checkOut > today) ??
      null,
    next: sorted.find((stay) => stay.checkIn > today) ?? null,
  };
}

export function kennelStatus(
  active: boolean,
  hasCurrentStay: boolean,
): KennelStatus {
  if (hasCurrentStay) return 'OCCUPIED';
  return active ? 'FREE' : 'INACTIVE';
}
