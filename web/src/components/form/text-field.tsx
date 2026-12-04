'use client';

import { RequiredMark } from './required-mark';
import type { ComponentProps } from 'react';
import type { LucideIcon } from 'lucide-react';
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
import { cn } from '@/lib/utils';
import { PasswordInput } from './password-input';

type TextFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: Path<T>;
  label: string;
  /** Shows the red asterisk; validation stays in the form's schema. */
  required?: boolean;
  /** Label only for screen readers, when a header above already names the column. */
  hideLabel?: boolean;
  description?: string;
  icon?: LucideIcon;
  onVisibilityChange?: (visible: boolean) => void;
} & Omit<ComponentProps<typeof Input>, 'name' | 'value' | 'defaultValue'>;

export function TextField<T extends FieldValues>({
  control,
  name,
  label,
  required = false,
  hideLabel = false,
  description,
  icon: Icon,
  onVisibilityChange,
  id,
  type,
  className,
  ...inputProps
}: TextFieldProps<T>) {
  const { field, fieldState } = useController({ control, name });
  const inputId = id ?? `field-${name}`;
  const sharedProps = {
    ...inputProps,
    ...field,
    id: inputId,
    value: field.value ?? '',
    'aria-invalid': fieldState.invalid,
    className: cn(Icon && 'pl-10', className),
  };

  return (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel htmlFor={inputId} className={cn(hideLabel && 'sr-only')}>
        {label}
        {required && <RequiredMark />}
      </FieldLabel>
      <div className="relative">
        {Icon && (
          <Icon className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 z-10 size-4 -translate-y-1/2" />
        )}
        {type === 'password' ? (
          <PasswordInput
            {...sharedProps}
            onVisibilityChange={onVisibilityChange}
          />
        ) : (
          <Input {...sharedProps} type={type} />
        )}
      </div>
      {description && <FieldDescription>{description}</FieldDescription>}
      <FieldError errors={[fieldState.error]} />
    </Field>
  );
}
