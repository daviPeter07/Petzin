'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { CreateEditModal } from '@/components/create-edit-modal/create-edit-modal';
import { TextField } from '@/components/form/text-field';
import { VALIDATION_MESSAGES as MESSAGES } from '@/constants/validation-messages';
import { useCreateSpecies } from '@/hooks/use-species';
import type { Species } from '@/schemas/species';
import { showFormError } from '@/utils/form-errors';
import { maxLengthMessage } from '@/utils/validation';

const NAME_LENGTH = 40;

const speciesFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, MESSAGES.required)
    .max(NAME_LENGTH, maxLengthMessage(NAME_LENGTH)),
});

type SpeciesFormValues = z.input<typeof speciesFormSchema>;

/** Registers a species from inside another form (the pet's "Espécie" +). */
export function SpeciesFormModal({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (species: Species) => void;
}) {
  const createSpecies = useCreateSpecies();
  const form = useForm<SpeciesFormValues>({
    resolver: zodResolver(speciesFormSchema),
    mode: 'onTouched',
    defaultValues: { name: '' },
  });

  useEffect(() => {
    if (open) form.reset({ name: '' });
  }, [form, open]);

  // Nested inside another form's modal: stop the submit from reaching the outer <form>.
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.stopPropagation();
    return form.handleSubmit(async ({ name }) => {
      try {
        onCreated(await createSpecies.mutateAsync({ name: name.trim() }));
      } catch (error) {
        showFormError(error, form.setError, ['name']);
      }
    })(event);
  };

  return (
    <CreateEditModal
      open={open}
      onOpenChange={onOpenChange}
      mode="create"
      title="Nova espécie"
      description="Fica disponível para todos os pets. Só cachorros dividem canil."
      submitLabel="Cadastrar espécie"
      size="sm"
      isSubmitting={form.formState.isSubmitting}
      error={form.formState.errors.root?.server?.message}
      onSubmit={submit}
    >
      <TextField
        control={form.control}
        name="name"
        label="Nome"
        placeholder="Coelho, pássaro…"
        required
        autoFocus
      />
    </CreateEditModal>
  );
}
