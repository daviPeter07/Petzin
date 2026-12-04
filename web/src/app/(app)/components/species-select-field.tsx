'use client';

import type { Control, FieldValues, Path } from 'react-hook-form';
import { InputSearchComplete } from '@/components/input-search-complete/input-search-complete';
import { useSpeciesOptions } from '@/hooks/use-species';
import { SpeciesFormModal } from './species-form-modal';

/** The pet's species, with the + to register a species that isn't in the list. */
export function SpeciesSelectField<T extends FieldValues>({
  control,
  name,
}: {
  control: Control<T>;
  name: Path<T>;
}) {
  const species = useSpeciesOptions();

  return (
    <InputSearchComplete
      control={control}
      name={name}
      label="Espécie"
      placeholder={
        species.isPending ? 'Carregando espécies…' : 'Busque a espécie'
      }
      emptyMessage="Nenhuma espécie com esse nome. Use o + para cadastrar."
      options={species.options}
      required
      create={{
        label: 'Cadastrar nova espécie',
        render: ({ open, onOpenChange, onCreated }) => (
          <SpeciesFormModal
            open={open}
            onOpenChange={onOpenChange}
            onCreated={(created) =>
              onCreated({ value: created.id, label: created.name })
            }
          />
        ),
      }}
    />
  );
}
