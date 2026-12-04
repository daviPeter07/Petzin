'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState, type FormEvent } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { CreateEditModal } from '@/components/create-edit-modal/create-edit-modal';
import { PhoneField } from '@/components/form/phone-field';
import { TextField } from '@/components/form/text-field';
import { OwnerPetFields } from './owner-pet-fields';
import { useCreateOwner, useUpdateOwner } from '@/hooks/use-owners';
import type { Owner } from '@/schemas/owner';
import { showFormError } from '@/utils/form-errors';
import {
  EMPTY_OWNER_PET,
  OWNER_FORM_FIELDS,
  OWNER_MAX_PETS,
  OWNER_MODAL_TEXT,
  OWNER_STEP_FIELDS,
  OWNER_STEPS,
} from './utils/constants';
import { toOwnerFormValues, toOwnerPayload } from './utils/functions';
import { ownerFormSchema, ownerWithPetSchema } from './utils/schemas';
import type { OwnerFormValues } from './utils/types';

type OwnerFormModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  owner?: Owner;
  /** New owners come with their first pet (second step); off when the pet form opens this. */
  withPet?: boolean;
  onCreated?: (owner: Owner) => void;
};

export function OwnerFormModal({
  open,
  onOpenChange,
  owner,
  withPet = true,
  onCreated,
}: OwnerFormModalProps) {
  const mode = owner ? 'edit' : 'create';
  const hasPetStep = !owner && withPet;
  const [step, setStep] = useState(0);
  const [wasOpen, setWasOpen] = useState(open);
  // Every opening starts on the first step.
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setStep(0);
  }
  const createOwner = useCreateOwner();
  const updateOwner = useUpdateOwner();
  const form = useForm<OwnerFormValues>({
    resolver: zodResolver(
      hasPetStep
        ? ownerWithPetSchema
        : (ownerFormSchema as typeof ownerWithPetSchema),
    ),
    mode: 'onTouched',
    defaultValues: toOwnerFormValues(owner),
  });

  const pets = useFieldArray({ control: form.control, name: 'pets' });

  useEffect(() => {
    if (open) form.reset(toOwnerFormValues(owner));
  }, [form, open, owner]);

  const save = form.handleSubmit(async (values) => {
    const payload = toOwnerPayload(values, hasPetStep);
    try {
      if (owner) {
        await updateOwner.mutateAsync({ id: owner.id, ...payload });
        onOpenChange(false);
        return;
      }
      const created = await createOwner.mutateAsync(payload);
      onOpenChange(false);
      onCreated?.(created);
    } catch (error) {
      showFormError(error, form.setError, OWNER_FORM_FIELDS);
    }
  });

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Opened from inside the pet form: keep this submit from reaching the outer <form>.
    event.stopPropagation();
    if (hasPetStep && step === 0) {
      if (await form.trigger([...OWNER_STEP_FIELDS])) setStep(1);
      return;
    }
    await save(event);
  };

  const text =
    OWNER_MODAL_TEXT[owner ? 'edit' : hasPetStep ? 'create' : 'createOnly'];

  return (
    <CreateEditModal
      open={open}
      onOpenChange={onOpenChange}
      mode={mode}
      {...text}
      submitLabel={
        hasPetStep
          ? pets.fields.length > 1
            ? `Cadastrar tutor e ${pets.fields.length} pets`
            : 'Cadastrar tutor e pet'
          : undefined
      }
      size={hasPetStep ? 'md' : 'sm'}
      isSubmitting={form.formState.isSubmitting}
      error={form.formState.errors.root?.server?.message}
      onSubmit={submit}
      steps={
        hasPetStep
          ? { titles: OWNER_STEPS, current: step, onBack: () => setStep(0) }
          : undefined
      }
    >
      {step === 0 ? (
        <>
          <TextField
            control={form.control}
            name="name"
            label="Nome"
            placeholder="Nome completo do tutor"
            autoComplete="name"
            required
          />
          <PhoneField
            control={form.control}
            name="phone"
            label="Telefone"
            required
          />
        </>
      ) : (
        <OwnerPetFields
          control={form.control}
          fields={pets.fields}
          canAdd={pets.fields.length < OWNER_MAX_PETS}
          onAdd={() => pets.append({ ...EMPTY_OWNER_PET })}
          onRemove={pets.remove}
          getValues={form.getValues}
          setValue={form.setValue}
          getFieldState={form.getFieldState}
          clearErrors={form.clearErrors}
        />
      )}
    </CreateEditModal>
  );
}
