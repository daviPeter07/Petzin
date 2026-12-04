'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { CreateEditModal } from '@/components/create-edit-modal/create-edit-modal';
import { SelectField } from '@/components/form/select-field';
import { TextField } from '@/components/form/text-field';
import { SPECIES_OPTIONS } from '@/constants/pet';
import { useOwnerOptions } from '@/hooks/use-owners';
import { useCreatePet, useUpdatePet } from '@/hooks/use-pets';
import type { Pet } from '@/schemas/pet';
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
  const owners = useOwnerOptions();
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
      />
      <SelectField
        control={form.control}
        name="species"
        label="Espécie"
        placeholder="Escolha a espécie"
        options={SPECIES_OPTIONS}
      />
      <TextField
        control={form.control}
        name="breed"
        label="Raça (opcional)"
        placeholder="Labrador, vira-lata…"
      />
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
    </CreateEditModal>
  );
}
