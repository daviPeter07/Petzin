'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm, useWatch, type Resolver } from 'react-hook-form';
import { CreateEditModal } from '@/components/create-edit-modal/create-edit-modal';
import { SelectField } from '@/components/form/select-field';
import { TextField } from '@/components/form/text-field';
import { useOwnerOptions } from '@/hooks/use-owners';
import { useCreateReservation } from '@/hooks/use-reservations';
import { todayInAppTimeZone } from '@/lib/app-timezone';
import type { Pet } from '@/schemas/pet';
import type { Reservation } from '@/schemas/reservation';
import { showFormError } from '@/utils/form-errors';
import {
  RESERVATION_FORM_FIELDS,
  RESERVATION_MODAL_TEXT,
} from '../utils/constants';
import {
  EMPTY_RESERVATION,
  toReservationPayload,
  useOwnerPets,
} from '../utils/functions';
import { reservationFormSchema } from '../utils/schemas';
import type { ReservationFormValues } from '../utils/types';
import { AvailabilitySummary } from './availability-summary';
import { PetPicker } from './pet-picker';

type ResolverContext = { pets: Pet[] };

// "Today" and the pets' species are read when validating, never while rendering.
const resolver: Resolver<ReservationFormValues, ResolverContext> = (
  values,
  context,
  options,
) =>
  zodResolver(
    reservationFormSchema({
      today: todayInAppTimeZone(),
      speciesOf: (id) => context?.pets.find((pet) => pet.id === id)?.species,
    }),
  )(values, context, options);

export function ReservationFormModal({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: (reservation: Reservation) => void;
}) {
  const owners = useOwnerOptions();
  const createReservation = useCreateReservation();
  const [pets, setPets] = useState<Pet[]>([]);
  const form = useForm<ReservationFormValues, ResolverContext>({
    resolver,
    context: { pets },
    mode: 'onTouched',
    defaultValues: EMPTY_RESERVATION,
  });
  const [ownerId, checkIn, checkOut] = useWatch({
    control: form.control,
    name: ['ownerId', 'checkIn', 'checkOut'],
  });
  const ownerPets = useOwnerPets(ownerId);
  const loadedPets = ownerPets.data?.data;
  if (loadedPets && loadedPets !== pets) setPets(loadedPets);

  useEffect(() => {
    if (open) form.reset(EMPTY_RESERVATION);
  }, [form, open]);

  useEffect(() => {
    form.setValue('petIds', []);
  }, [form, ownerId]);

  const submit = form.handleSubmit(async (values) => {
    try {
      const reservation = await createReservation.mutateAsync(
        toReservationPayload(values),
      );
      // Navigating away closes the modal; closing it first would rewrite the URL and undo the navigation.
      if (onCreated) onCreated(reservation);
      else onOpenChange(false);
    } catch (error) {
      showFormError(error, form.setError, RESERVATION_FORM_FIELDS);
    }
  });

  return (
    <CreateEditModal
      open={open}
      onOpenChange={onOpenChange}
      mode="create"
      {...RESERVATION_MODAL_TEXT}
      size="lg"
      columns={2}
      isSubmitting={form.formState.isSubmitting}
      error={form.formState.errors.root?.server?.message}
      onSubmit={submit}
    >
      <div className="sm:col-span-2">
        <SelectField
          control={form.control}
          name="ownerId"
          label="Tutor"
          placeholder={
            owners.isPending ? 'Carregando tutores…' : 'Escolha o tutor'
          }
          options={owners.options}
          disabled={owners.isPending}
        />
      </div>
      <PetPicker
        control={form.control}
        pets={pets}
        hasOwner={Boolean(ownerId)}
        isPending={ownerPets.isPending}
      />
      <TextField
        control={form.control}
        name="checkIn"
        label="Entrada"
        type="date"
      />
      <TextField
        control={form.control}
        name="checkOut"
        label="Saída"
        type="date"
      />
      <AvailabilitySummary checkIn={checkIn} checkOut={checkOut} />
    </CreateEditModal>
  );
}
