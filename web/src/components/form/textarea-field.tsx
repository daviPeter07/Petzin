'use client';

import type { ComponentProps } from 'react';
import {
  useController,
  type Control,
  type FieldValues,
  type Path,
} from 'react-hook-form';
import { RequiredMark } from './required-mark';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Textarea } from '@/components/ui/textarea';

type TextareaFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: Path<T>;
  label: string;
  /** Shows the red asterisk; validation stays in the form's schema. */
  required?: boolean;
} & Omit<ComponentProps<typeof Textarea>, 'name' | 'value' | 'defaultValue'>;

export function TextareaField<T extends FieldValues>({
  control,
  name,
  label,
  required = false,
  ...props
}: TextareaFieldProps<T>) {
  const { field, fieldState } = useController({ control, name });
  const inputId = `field-${name}`;

  return (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel htmlFor={inputId}>
        {label}
        {required && <RequiredMark />}
      </FieldLabel>
      <Textarea
        {...props}
        {...field}
        id={inputId}
        value={field.value ?? ''}
        aria-invalid={fieldState.invalid}
      />
      <FieldError errors={[fieldState.error]} />
    </Field>
  );
}
