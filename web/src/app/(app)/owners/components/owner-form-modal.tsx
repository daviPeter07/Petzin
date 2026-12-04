'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { CreateEditModal } from '@/components/create-edit-modal/create-edit-modal';
import { PhoneField } from '@/components/form/phone-field';
import { TextField } from '@/components/form/text-field';
import { useCreateOwner, useUpdateOwner } from '@/hooks/use-owners';
import type { Owner } from '@/schemas/owner';
import { showFormError } from '@/utils/form-errors';
import { OWNER_FORM_FIELDS, OWNER_MODAL_TEXT } from '../utils/constants';
import { toOwnerFormValues, toOwnerPayload } from '../utils/functions';
import { ownerFormSchema } from '../utils/schemas';
import type { OwnerFormValues } from '../utils/types';

type OwnerFormModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  owner?: Owner;
};

export function OwnerFormModal({
  open,
  onOpenChange,
  owner,
}: OwnerFormModalProps) {
  const mode = owner ? 'edit' : 'create';
  const createOwner = useCreateOwner();
  const updateOwner = useUpdateOwner();
  const form = useForm<OwnerFormValues>({
    resolver: zodResolver(ownerFormSchema),
    mode: 'onTouched',
    defaultValues: toOwnerFormValues(owner),
  });

  useEffect(() => {
    if (open) form.reset(toOwnerFormValues(owner));
  }, [form, open, owner]);

  const submit = form.handleSubmit(async (values) => {
    const payload = toOwnerPayload(values);
    try {
      if (owner) await updateOwner.mutateAsync({ id: owner.id, ...payload });
      else await createOwner.mutateAsync(payload);
      onOpenChange(false);
    } catch (error) {
      showFormError(error, form.setError, OWNER_FORM_FIELDS);
    }
  });

  return (
    <CreateEditModal
      open={open}
      onOpenChange={onOpenChange}
      mode={mode}
      {...OWNER_MODAL_TEXT[mode]}
      size="sm"
      isSubmitting={form.formState.isSubmitting}
      error={form.formState.errors.root?.server?.message}
      onSubmit={submit}
    >
      <TextField
        control={form.control}
        name="name"
        label="Nome"
        placeholder="Nome completo do tutor"
        autoComplete="name"
      />
      <PhoneField control={form.control} name="phone" label="Telefone" />
    </CreateEditModal>
  );
}
