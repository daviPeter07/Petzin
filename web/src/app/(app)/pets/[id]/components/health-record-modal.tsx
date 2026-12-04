'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { CreateEditModal } from '@/components/create-edit-modal/create-edit-modal';
import { SelectField } from '@/components/form/select-field';
import { TextField } from '@/components/form/text-field';
import { TextareaField } from '@/components/form/textarea-field';
import { HEALTH_RECORD_TYPE_OPTIONS } from '@/constants/health-record';
import { useCreateHealthRecord } from '@/hooks/use-pets';
import { useHotelToday } from '@/hooks/use-calendar';
import { showFormError } from '@/utils/form-errors';
import {
  HEALTH_RECORD_FORM_FIELDS,
  HEALTH_RECORD_MODAL_TEXT,
} from '../../utils/constants';
import { toHealthRecordPayload } from '../../utils/functions';
import { healthRecordFormSchema } from '../../utils/schemas';
import type { HealthRecordFormValues } from '../../utils/types';

const EMPTY_RECORD: HealthRecordFormValues = {
  type: '',
  recordedOn: '',
  description: '',
};

export function HealthRecordModal({
  petId,
  open,
  onOpenChange,
}: {
  petId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const createRecord = useCreateHealthRecord(petId);
  const today = useHotelToday();
  const form = useForm<HealthRecordFormValues>({
    resolver: zodResolver(healthRecordFormSchema),
    mode: 'onTouched',
    defaultValues: EMPTY_RECORD,
  });

  useEffect(() => {
    if (open) {
      form.reset({ ...EMPTY_RECORD, recordedOn: today ?? '' });
    }
  }, [form, open, today]);

  const submit = form.handleSubmit(async (values) => {
    try {
      await createRecord.mutateAsync(toHealthRecordPayload(values));
      onOpenChange(false);
    } catch (error) {
      showFormError(error, form.setError, HEALTH_RECORD_FORM_FIELDS);
    }
  });

  return (
    <CreateEditModal
      open={open}
      onOpenChange={onOpenChange}
      mode="create"
      {...HEALTH_RECORD_MODAL_TEXT}
      columns={2}
      isSubmitting={form.formState.isSubmitting}
      error={form.formState.errors.root?.server?.message}
      onSubmit={submit}
    >
      <SelectField
        control={form.control}
        name="type"
        label="Tipo"
        required
        placeholder="Escolha o tipo"
        options={HEALTH_RECORD_TYPE_OPTIONS}
      />
      <TextField
        control={form.control}
        name="recordedOn"
        label="Data"
        required
        type="date"
      />
      <div className="sm:col-span-2">
        <TextareaField
          control={form.control}
          name="description"
          label="Descrição"
          required
          placeholder="Ex.: V10, reforço anual."
          rows={4}
        />
      </div>
    </CreateEditModal>
  );
}
