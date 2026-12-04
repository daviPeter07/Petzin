'use client';

import { PlusIcon, Trash2Icon } from 'lucide-react';
import { useLayoutEffect, useRef, useState } from 'react';
import {
  useFormState,
  type Control,
  type FieldArrayWithId,
  type UseFormClearErrors,
  type UseFormGetFieldState,
  type UseFormGetValues,
  type UseFormSetValue,
} from 'react-hook-form';
import { RequiredMark } from '@/components/form/required-mark';
import { TextField } from '@/components/form/text-field';
import { InputSearchComplete } from '@/components/input-search-complete/input-search-complete';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useSpeciesOptions } from '@/hooks/use-species';
import { SpeciesFormModal } from '../species-form-modal';
import type { OwnerFormValues } from './utils/types';

// Number · name · species · breed · remove. On phones the breed and the remove button drop to a second line.
const PET_KEYS = ['name', 'speciesId', 'breed'] as const;

const ROW =
  'grid grid-cols-[1.25rem_1fr_1fr] items-start gap-x-2 gap-y-2 px-3 sm:grid-cols-[1.25rem_1fr_1fr_1fr_2rem]';

/** The second step: one line per pet, with the column names once on top. */
export function OwnerPetFields({
  control,
  fields,
  canAdd,
  onAdd,
  onRemove,
  getValues,
  setValue,
  getFieldState,
  clearErrors,
}: {
  control: Control<OwnerFormValues>;
  fields: FieldArrayWithId<OwnerFormValues, 'pets', 'id'>[];
  canAdd: boolean;
  onAdd: () => void;
  onRemove: (index: number) => void;
  getValues: UseFormGetValues<OwnerFormValues>;
  setValue: UseFormSetValue<OwnerFormValues>;
  getFieldState: UseFormGetFieldState<OwnerFormValues>;
  clearErrors: UseFormClearErrors<OwnerFormValues>;
}) {
  const species = useSpeciesOptions();
  const [isSpeciesOpen, setIsSpeciesOpen] = useState(false);
  const { errors, submitCount } = useFormState({ control });
  // Submit attempt count when each row was added.
  const addedAt = useRef(new Map<string, number>());

  // Adding or removing a row makes the form validate the whole list, so a row that
  // was just added would show up already red. Until it's touched or the form is sent
  // again, its errors are dropped. A layout effect runs before the browser paints,
  // so the error never flashes on screen.
  useLayoutEffect(() => {
    fields.forEach((field, index) => {
      if (!addedAt.current.has(field.id)) {
        addedAt.current.set(field.id, submitCount);
      }
      if (addedAt.current.get(field.id) !== submitCount) return;
      for (const key of PET_KEYS) {
        const path = `pets.${index}.${key}` as const;
        const state = getFieldState(path);
        if (state.error && !state.isTouched) clearErrors(path);
      }
    });
  }, [errors, fields, submitCount, getFieldState, clearErrors]);

  // A species created from the header goes to the last pet still without one.
  const fillSpecies = (speciesId: string) => {
    const pets = getValues('pets');
    const index = pets.findLastIndex((pet) => !pet.speciesId);
    if (index >= 0) {
      setValue(`pets.${index}.speciesId`, speciesId, { shouldValidate: true });
    }
    setIsSpeciesOpen(false);
  };

  return (
    <div className="overflow-hidden rounded-lg border">
      <div
        className={`${ROW} bg-muted/60 text-muted-foreground border-b py-2 text-xs font-medium max-sm:hidden`}
      >
        <span aria-hidden>#</span>
        <span className="flex items-center gap-1">
          Nome
          <RequiredMark />
        </span>
        <span className="flex items-center justify-between gap-1">
          <span className="flex items-center gap-1">
            Espécie
            <RequiredMark />
          </span>
          <Tooltip>
            <TooltipTrigger
              type="button"
              aria-label="Cadastrar nova espécie"
              onClick={() => setIsSpeciesOpen(true)}
              className="text-primary hover:bg-primary/10 focus-visible:ring-ring -my-1 grid size-6 place-items-center rounded-md outline-none focus-visible:ring-2"
            >
              <PlusIcon aria-hidden className="size-4" />
            </TooltipTrigger>
            <TooltipContent>Cadastrar nova espécie</TooltipContent>
          </Tooltip>
        </span>
        <span>Raça</span>
      </div>

      <ol className="divide-y">
        {fields.map((field, index) => (
          <li key={field.id} className={`${ROW} py-2.5`}>
            <span
              aria-hidden
              className="text-muted-foreground flex h-8 items-center text-xs font-medium tabular-nums max-sm:row-span-2"
            >
              {index + 1}
            </span>
            <TextField
              control={control}
              name={`pets.${index}.name`}
              label={`Nome do pet ${index + 1}`}
              placeholder="Nome"
              hideLabel
              required
            />
            <InputSearchComplete
              control={control}
              name={`pets.${index}.speciesId`}
              label={`Espécie do pet ${index + 1}`}
              placeholder={species.isPending ? 'Carregando…' : 'Espécie'}
              emptyMessage="Nenhuma espécie com esse nome."
              options={species.options}
              hideLabel
              required
            />
            <TextField
              control={control}
              name={`pets.${index}.breed`}
              label={`Raça do pet ${index + 1}`}
              placeholder="Raça"
              hideLabel
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground hover:text-destructive mt-0.5 justify-self-end disabled:invisible"
              aria-label={`Remover pet ${index + 1}`}
              disabled={fields.length === 1}
              onClick={() => onRemove(index)}
            >
              <Trash2Icon />
            </Button>
          </li>
        ))}
      </ol>

      <div className="flex border-t">
        {canAdd && (
          <button
            type="button"
            onClick={onAdd}
            className="text-primary hover:bg-primary/5 focus-visible:bg-primary/5 flex flex-1 items-center gap-2 px-3 py-2.5 text-sm font-medium outline-none"
          >
            <PlusIcon aria-hidden className="size-4" />
            Adicionar outro pet
          </button>
        )}
        <button
          type="button"
          onClick={() => setIsSpeciesOpen(true)}
          className="text-muted-foreground hover:bg-muted/60 focus-visible:bg-muted/60 ml-auto flex items-center gap-2 px-3 py-2.5 text-sm outline-none sm:hidden"
        >
          <PlusIcon aria-hidden className="size-4" />
          Nova espécie
        </button>
      </div>

      <SpeciesFormModal
        open={isSpeciesOpen}
        onOpenChange={setIsSpeciesOpen}
        onCreated={(created) => fillSpecies(created.id)}
      />
    </div>
  );
}
