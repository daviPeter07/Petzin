'use client';

import { RequiredMark } from './required-mark';
import {
  useController,
  type Control,
  type FieldValues,
  type Path,
} from 'react-hook-form';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { formatCurrencyInput } from '@/utils/form-fields';

type MoneyFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: Path<T>;
  label: string;
  /** Shows the red asterisk; validation stays in the form's schema. */
  required?: boolean;
  description?: string;
};

/** Money typed from the right, in cents: 7 → R$ 0,07, 7500 → R$ 75,00. */
export function MoneyField<T extends FieldValues>({
  control,
  name,
  label,
  required = false,
  description,
}: MoneyFieldProps<T>) {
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
        inputMode="numeric"
        placeholder="R$ 0,00"
        value={field.value ?? ''}
        onChange={(event) =>
          field.onChange(formatCurrencyInput(event.target.value))
        }
        aria-invalid={fieldState.invalid}
      />
      {description && <FieldDescription>{description}</FieldDescription>}
      <FieldError errors={[fieldState.error]} />
    </Field>
  );
}
