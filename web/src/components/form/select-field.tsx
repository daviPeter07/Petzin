'use client';

import {
  useController,
  type Control,
  type FieldValues,
  type Path,
} from 'react-hook-form';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type SelectFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: Path<T>;
  label: string;
  placeholder: string;
  options: readonly { value: string; label: string }[];
  disabled?: boolean;
};

export function SelectField<T extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  options,
  disabled,
}: SelectFieldProps<T>) {
  const {
    field: { ref: triggerRef, onBlur, onChange, value },
    fieldState,
  } = useController({ control, name });
  const triggerId = `field-${name}`;

  return (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel htmlFor={triggerId}>{label}</FieldLabel>
      <Select
        items={options}
        value={value || null}
        onValueChange={(next) => onChange(next ?? '')}
        // Focus moves into the list while it is open; the field only counts as touched when it closes.
        onOpenChange={(open) => !open && onBlur()}
        disabled={disabled}
      >
        <SelectTrigger
          id={triggerId}
          ref={triggerRef}
          aria-invalid={fieldState.invalid}
          className="w-full"
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FieldError errors={[fieldState.error]} />
    </Field>
  );
}
