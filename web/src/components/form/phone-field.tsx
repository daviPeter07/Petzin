'use client';

import {
  useController,
  type Control,
  type FieldValues,
  type Path,
} from 'react-hook-form';
import { RequiredMark } from './required-mark';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { formatPhoneInput } from '@/utils/form-fields';

type PhoneFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: Path<T>;
  label: string;
  /** Shows the red asterisk; validation stays in the form's schema. */
  required?: boolean;
};

export function PhoneField<T extends FieldValues>({
  control,
  name,
  label,
  required = false,
}: PhoneFieldProps<T>) {
  const { field, fieldState } = useController({ control, name });
  const inputId = `field-${name}`;

  return (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel htmlFor={inputId}>
        {label}
        {required && <RequiredMark />}
      </FieldLabel>
      <Input
        {...field}
        id={inputId}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="(92) 99123-4567"
        value={field.value ?? ''}
        onChange={(event) =>
          field.onChange(formatPhoneInput(event.target.value))
        }
        aria-invalid={fieldState.invalid}
      />
      <FieldError errors={[fieldState.error]} />
    </Field>
  );
}
