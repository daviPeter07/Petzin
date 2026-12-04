import { PetSpecies } from '@prisma/client';
import { BusinessRuleException } from '@/common/exceptions/business-rule.exception';
import { shiftDate } from '@/utils/functions/calendar-date.function';
import {
  RESERVATION_ERROR_CODES as CODES,
  RESERVATION_LIMITS,
} from './reservations.constants';

const formatBR = (date: string) => date.split('-').reverse().join('/');

/** Nights between two calendar dates; the check-out day is not charged. */
export function nightsBetween(checkIn: string, checkOut: string): number {
  return Math.round(
    (Date.parse(`${checkOut}T00:00:00Z`) - Date.parse(`${checkIn}T00:00:00Z`)) /
      86_400_000,
  );
}

/** Validates the stay and returns its number of nights. */
export function checkPeriod(
  checkIn: string,
  checkOut: string,
  today: string,
): number {
  const nights = nightsBetween(checkIn, checkOut);

  if (nights <= 0) {
    throw new BusinessRuleException(
      CODES.CHECK_OUT_NOT_AFTER_CHECK_IN,
      'A saída precisa ser depois da entrada.',
      { checkIn, checkOut },
    );
  }
  if (checkIn < today) {
    throw new BusinessRuleException(
      CODES.CHECK_IN_IN_PAST,
      `A entrada não pode ser antes de hoje (${formatBR(today)}).`,
      { checkIn, today },
    );
  }
  if (checkIn > shiftDate(today, RESERVATION_LIMITS.maxDaysAhead)) {
    throw new BusinessRuleException(
      CODES.CHECK_IN_TOO_FAR,
      'A entrada pode ser no máximo 1 ano à frente.',
      { checkIn, today },
    );
  }
  if (nights > RESERVATION_LIMITS.maxNights) {
    throw new BusinessRuleException(
      CODES.STAY_TOO_LONG,
      `Uma reserva tem no máximo ${RESERVATION_LIMITS.maxNights} diárias.`,
      { nights },
    );
  }
  return nights;
}

type GroupPet = {
  id: string;
  name: string;
  ownerId: string;
  species: PetSpecies;
};

/** One kennel holds the owner's pets: one of any species, or two dogs. */
export function checkPetGroup(pets: GroupPet[], ownerId: string): void {
  const strangers = pets.filter((pet) => pet.ownerId !== ownerId);
  if (strangers.length > 0) {
    throw new BusinessRuleException(
      CODES.PETS_FROM_ANOTHER_OWNER,
      `${strangers.map((pet) => pet.name).join(' e ')} não é do tutor da reserva.`,
      { petIds: strangers.map((pet) => pet.id) },
    );
  }
  if (pets.length > 1 && pets.some((pet) => pet.species !== PetSpecies.DOG)) {
    throw new BusinessRuleException(
      CODES.ONLY_DOGS_SHARE_KENNEL,
      'Dois pets só dividem canil se forem cachorros.',
    );
  }
}
