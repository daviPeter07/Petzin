'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { CreateEditModal } from '@/components/create-edit-modal/create-edit-modal';
import { TextField } from '@/components/form/text-field';
import { useCreatePet, useUpdatePet } from '@/hooks/use-pets';
import type { Pet } from '@/schemas/pet';
import { OwnerSelectField } from '@/app/(app)/components/owner-select-field';
import { SpeciesSelectField } from '@/app/(app)/components/species-select-field';
import { showFormError } from '@/utils/form-errors';
import { PET_FORM_FIELDS, PET_MODAL_TEXT } from '../utils/constants';
import { toPetFormValues, toPetPayload } from '../utils/functions';
import { petFormSchema } from '../utils/schemas';
import type { PetFormValues } from '../utils/types';

type PetFormModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pet?: Pet;
  /** Owner already chosen when the form opens from the owner's page. */
  defaultOwnerId?: string;
};

export function PetFormModal({
  open,
  onOpenChange,
  pet,
  defaultOwnerId,
}: PetFormModalProps) {
  const mode = pet ? 'edit' : 'create';
  const createPet = useCreatePet();
  const updatePet = useUpdatePet();
  const form = useForm<PetFormValues>({
    resolver: zodResolver(petFormSchema),
    mode: 'onTouched',
    defaultValues: toPetFormValues(pet, defaultOwnerId),
  });

  useEffect(() => {
    if (open) form.reset(toPetFormValues(pet, defaultOwnerId));
  }, [defaultOwnerId, form, open, pet]);

  const submit = form.handleSubmit(async (values) => {
    const payload = toPetPayload(values);
    try {
      if (pet) await updatePet.mutateAsync({ id: pet.id, ...payload });
      else await createPet.mutateAsync(payload);
      onOpenChange(false);
    } catch (error) {
      showFormError(error, form.setError, PET_FORM_FIELDS);
    }
  });

  return (
    <CreateEditModal
      open={open}
      onOpenChange={onOpenChange}
      mode={mode}
      {...PET_MODAL_TEXT[mode]}
      columns={2}
      isSubmitting={form.formState.isSubmitting}
      error={form.formState.errors.root?.server?.message}
      onSubmit={submit}
    >
      <TextField
        control={form.control}
        name="name"
        label="Nome"
        placeholder="Rex"
        required
      />
      <SpeciesSelectField control={form.control} name="speciesId" />
      <TextField
        control={form.control}
        name="breed"
        label="Raça"
        placeholder="Labrador, vira-lata…"
      />
      <OwnerSelectField control={form.control} name="ownerId" />
    </CreateEditModal>
  );
}
