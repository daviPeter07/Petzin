'use client';

import type { Control, FieldValues, Path } from 'react-hook-form';
import { InputSearchComplete } from '@/components/input-search-complete/input-search-complete';
import { useOwnerOptions } from '@/hooks/use-owners';
import { OwnerFormModal } from './owner-form-modal/owner-form-modal';

/** The owner, searchable, with the + to register one that isn't in the list yet. */
export function OwnerSelectField<T extends FieldValues>({
  control,
  name,
  disabled,
  createWithPet = false,
}: {
  control: Control<T>;
  name: Path<T>;
  disabled?: boolean;
  /** The reservation needs the owner's pet too; the pet form is registering it already. */
  createWithPet?: boolean;
}) {
  const owners = useOwnerOptions();

  return (
    <InputSearchComplete
      control={control}
      name={name}
      label="Tutor"
      placeholder={
        owners.isPending ? 'Carregando tutores…' : 'Busque o tutor pelo nome'
      }
      emptyMessage="Nenhum tutor encontrado. Use o + para cadastrar."
      options={owners.options}
      required
      disabled={disabled}
      create={{
        label: 'Cadastrar novo tutor',
        render: ({ open, onOpenChange, onCreated }) => (
          <OwnerFormModal
            open={open}
            onOpenChange={onOpenChange}
            withPet={createWithPet}
            onCreated={(owner) =>
              onCreated({ value: owner.id, label: owner.name })
            }
          />
        ),
      }}
    />
  );
}
