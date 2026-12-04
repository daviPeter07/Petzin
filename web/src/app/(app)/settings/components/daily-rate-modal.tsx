'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { CreateEditModal } from '@/components/create-edit-modal/create-edit-modal';
import { MoneyField } from '@/components/form/money-field';
import { useCreateDailyRate } from '@/hooks/use-daily-rates';
import { formatCurrencyBR } from '@/lib/format';
import { showFormError } from '@/utils/form-errors';
import {
  DAILY_RATE_FORM_FIELDS,
  DAILY_RATE_MODAL_TEXT,
} from '../utils/constants';
import { toDailyRatePayload } from '../utils/functions';
import { dailyRateFormSchema } from '../utils/schemas';
import type { DailyRateFormValues } from '../utils/types';

export function DailyRateModal({
  open,
  onOpenChange,
  currentAmount,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentAmount?: string;
}) {
  const createRate = useCreateDailyRate();
  const form = useForm<DailyRateFormValues>({
    resolver: zodResolver(dailyRateFormSchema),
    mode: 'onTouched',
    defaultValues: { amount: '' },
  });

  useEffect(() => {
    if (open) form.reset({ amount: '' });
  }, [form, open]);

  const submit = form.handleSubmit(async (values) => {
    try {
      await createRate.mutateAsync(toDailyRatePayload(values));
      onOpenChange(false);
    } catch (error) {
      showFormError(error, form.setError, DAILY_RATE_FORM_FIELDS);
    }
  });

  return (
    <CreateEditModal
      open={open}
      onOpenChange={onOpenChange}
      mode="edit"
      {...DAILY_RATE_MODAL_TEXT}
      size="sm"
      isSubmitting={form.formState.isSubmitting}
      error={form.formState.errors.root?.server?.message}
      onSubmit={submit}
    >
      <MoneyField
        control={form.control}
        name="amount"
        label="Nova diária por canil"
        required
        description={
          currentAmount
            ? `Hoje é ${formatCurrencyBR(currentAmount)} por noite.`
            : undefined
        }
      />
    </CreateEditModal>
  );
}
