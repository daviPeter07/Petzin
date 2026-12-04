'use client';

import { CheckIcon } from 'lucide-react';
import { useController, type Control } from 'react-hook-form';
import { PetAvatar } from '@/components/pet-avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { RequiredMark } from '@/components/form/required-mark';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { cn } from '@/lib/utils';
import type { Pet } from '@/schemas/pet';
import type { ReservationFormValues } from '../utils/types';

type PetPickerProps = {
  control: Control<ReservationFormValues>;
  pets: Pet[];
  hasOwner: boolean;
  isPending: boolean;
};

export function PetPicker({
  control,
  pets,
  hasOwner,
  isPending,
}: PetPickerProps) {
  const { field, fieldState } = useController({ control, name: 'petIds' });
  const selected: string[] = field.value;

  const toggle = (id: string) =>
    field.onChange(
      selected.includes(id)
        ? selected.filter((item) => item !== id)
        : [...selected, id],
    );

  return (
    <Field data-invalid={fieldState.invalid} className="sm:col-span-2">
      <FieldLabel id="pet-picker-label">
        Pets
        <RequiredMark />
      </FieldLabel>
      {!hasOwner ? (
        <p className="text-muted-foreground text-sm">
          Escolha o tutor para ver os pets dele.
        </p>
      ) : isPending ? (
        <div className="flex gap-2">
          <Skeleton className="h-10 w-28 rounded-full" />
          <Skeleton className="h-10 w-28 rounded-full" />
        </div>
      ) : pets.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          Este tutor ainda não tem pets cadastrados.
        </p>
      ) : (
        <div
          role="group"
          aria-labelledby="pet-picker-label"
          className="flex flex-wrap gap-2"
        >
          {pets.map((pet) => {
            const isSelected = selected.includes(pet.id);
            return (
              <button
                key={pet.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => toggle(pet.id)}
                onBlur={field.onBlur}
                className={cn(
                  'focus-visible:ring-ring/50 flex items-center gap-2 rounded-full border py-1 pr-3 pl-1 text-sm transition-colors outline-none focus-visible:ring-3',
                  isSelected
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'text-foreground hover:bg-muted',
                )}
              >
                <PetAvatar
                  name={pet.name}
                  species={pet.species}
                  photoUrl={pet.photoUrl}
                  className="size-7"
                />
                {pet.name}
                <span className="text-muted-foreground text-xs">
                  {pet.species.name}
                </span>
                {isSelected && <CheckIcon aria-hidden className="size-3.5" />}
              </button>
            );
          })}
        </div>
      )}
      <FieldError errors={[fieldState.error]} />
    </Field>
  );
}
