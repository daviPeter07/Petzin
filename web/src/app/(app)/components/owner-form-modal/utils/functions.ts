import type { Owner, OwnerPayload } from '@/schemas/owner';
import { formatPhoneInput, onlyDigits } from '@/utils/form-fields';
import { EMPTY_OWNER_PET } from './constants';
import type { OwnerFormValues } from './types';

export function toOwnerFormValues(owner?: Owner): OwnerFormValues {
  return {
    name: owner?.name ?? '',
    phone: owner ? formatPhoneInput(owner.phone) : '',
    pets: [{ ...EMPTY_OWNER_PET }],
  };
}

export function toOwnerPayload(
  values: OwnerFormValues,
  withPet: boolean,
): OwnerPayload {
  return {
    name: values.name.trim(),
    phone: onlyDigits(values.phone),
    ...(withPet && {
      pets: values.pets.map((pet) => ({
        name: pet.name.trim(),
        speciesId: pet.speciesId,
        breed: pet.breed.trim() || null,
      })),
    }),
  };
}
