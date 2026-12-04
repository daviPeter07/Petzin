'use client';

import { PlusIcon } from 'lucide-react';
import { useState } from 'react';
import {
  useController,
  type Control,
  type FieldValues,
  type Path,
} from 'react-hook-form';
import { RequiredMark } from '@/components/form/required-mark';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { DEFAULT_PLACEHOLDER, EMPTY_MESSAGE } from './utils/constants';
import type { CreateAction, SearchOption } from './utils/types';

type InputSearchCompleteProps<T extends FieldValues> = {
  control: Control<T>;
  name: Path<T>;
  label: string;
  options: SearchOption[];
  placeholder?: string;
  emptyMessage?: string;
  required?: boolean;
  disabled?: boolean;
  /** The + at the right of the label: create the record without leaving the form. */
  create?: CreateAction;
  /** Label only for screen readers, when a header above already names the column (no +). */
  hideLabel?: boolean;
};

/** A select you can type into to filter, with a shortcut to register what is missing. */
export function InputSearchComplete<T extends FieldValues>({
  control,
  name,
  label,
  options,
  placeholder = DEFAULT_PLACEHOLDER,
  emptyMessage = EMPTY_MESSAGE,
  required = false,
  disabled = false,
  create,
  hideLabel = false,
}: InputSearchCompleteProps<T>) {
  const {
    field: { value, onChange, onBlur },
    fieldState,
  } = useController({ control, name });
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  // Until the list refetches, the record just created is not among the options yet.
  const [created, setCreated] = useState<SearchOption | null>(null);
  const inputId = `field-${name}`;

  const items =
    created && !options.some((option) => option.value === created.value)
      ? [...options, created]
      : options;
  const selected = items.find((option) => option.value === value) ?? null;

  return (
    <Field data-invalid={fieldState.invalid}>
      <div
        className={
          hideLabel ? 'sr-only' : 'flex items-center justify-between gap-2'
        }
      >
        <FieldLabel htmlFor={inputId}>
          {label}
          {required && <RequiredMark />}
        </FieldLabel>
        {create && !hideLabel && (
          <Tooltip>
            <TooltipTrigger
              type="button"
              aria-label={create.label}
              disabled={disabled}
              onClick={() => setIsCreateOpen(true)}
              className="text-primary hover:bg-primary/10 focus-visible:ring-ring grid size-6 place-items-center rounded-md outline-none focus-visible:ring-2 disabled:opacity-50"
            >
              <PlusIcon aria-hidden className="size-4" />
            </TooltipTrigger>
            <TooltipContent>{create.label}</TooltipContent>
          </Tooltip>
        )}
      </div>

      <Combobox
        items={items}
        value={selected}
        onValueChange={(item: SearchOption | null) =>
          onChange(item?.value ?? '')
        }
        onOpenChange={(open) => !open && onBlur()}
        itemToStringLabel={(item: SearchOption) => item.label}
        isItemEqualToValue={(item: SearchOption, current: SearchOption) =>
          item.value === current.value
        }
        disabled={disabled}
      >
        <ComboboxInput
          id={inputId}
          placeholder={placeholder}
          aria-invalid={fieldState.invalid}
          className="w-full"
        />
        <ComboboxContent>
          <ComboboxEmpty>{emptyMessage}</ComboboxEmpty>
          <ComboboxList>
            {(item: SearchOption) => (
              <ComboboxItem key={item.value} value={item}>
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <FieldError errors={[fieldState.error]} />

      {create?.render({
        open: isCreateOpen,
        onOpenChange: setIsCreateOpen,
        onCreated: (option) => {
          setCreated(option);
          onChange(option.value);
          setIsCreateOpen(false);
        },
      })}
    </Field>
  );
}
