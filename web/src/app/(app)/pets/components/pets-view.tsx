'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { parseAsString, useQueryState } from 'nuqs';
import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/layout/page-header';
import { PetAvatar } from '@/components/pet-avatar';
import { SummaryCards } from '@/components/summary-cards';
import {
  ServerTable,
  type ServerColumn,
} from '@/components/table/server-table';
import { useDeletePet } from '@/hooks/use-pets';
import { useSpeciesOptions } from '@/hooks/use-species';
import { useTableState } from '@/hooks/use-table-state';
import { useUrlAction } from '@/hooks/use-url-action';
import { formatDateBR } from '@/lib/format';
import type { Pet } from '@/schemas/pet';
import {
  CREATE_PET_ACTION,
  DELETE_PET_TEXTS,
  PETS_FILTER_KEYS,
  PETS_PATH,
} from '../utils/constants';
import {
  petHref,
  petSummaryCards,
  usePetsPage,
  usePetsSummary,
} from '../utils/functions';
import { PetFormModal } from './pet-form-modal';

function petColumns(
  speciesOptions: { value: string; label: string }[],
): ServerColumn<Pet>[] {
  return [
    {
      key: 'name',
      header: 'Nome',
      sortKey: 'name',
      filter: { key: 'search', type: 'text', placeholder: 'Pet ou tutor' },
      cell: (pet) => (
        <Link
          href={petHref(pet.id)}
          className="inline-flex items-center gap-2.5 font-medium hover:underline"
        >
          <PetAvatar
            name={pet.name}
            species={pet.species}
            photoUrl={pet.photoUrl}
          />
          {pet.name}
        </Link>
      ),
    },
    {
      key: 'species',
      header: 'Espécie',
      filter: { key: 'speciesId', type: 'select', options: speciesOptions },
      cell: (pet) => pet.species.name,
    },
    { key: 'breed', header: 'Raça', cell: (pet) => pet.breed ?? '-' },
    {
      key: 'owner',
      header: 'Tutor',
      sortKey: 'owner',
      cell: (pet) => (
        <Link href={`/owners/${pet.owner.id}`} className="hover:underline">
          {pet.owner.name}
        </Link>
      ),
    },
    {
      key: 'createdAt',
      header: 'Cadastro',
      sortKey: 'createdAt',
      cell: (pet) => formatDateBR(pet.createdAt),
    },
  ];
}

export function PetsView() {
  const router = useRouter();
  const state = useTableState(PETS_FILTER_KEYS);
  const petsPage = usePetsPage(state);
  const summary = usePetsSummary();
  const deletePet = useDeletePet();
  const [isCreateOpen, setIsCreateOpen] = useUrlAction(CREATE_PET_ACTION);
  // "Cadastrar pet" on the owner's page opens the form with the owner chosen.
  const [ownerId, setOwnerId] = useQueryState('ownerId', parseAsString);
  const [editing, setEditing] = useState<Pet>();
  const species = useSpeciesOptions();
  const columns = useMemo(() => petColumns(species.options), [species.options]);

  return (
    <>
      <PageHeader
        title="Pets"
        description="Fichas com espécie, raça, tutor e histórico médico."
      />

      <SummaryCards
        cards={petSummaryCards(summary.data, state.filters.speciesId)}
        isLoading={summary.isPending}
      />

      <ServerTable
        primaryAction={{
          href: `${PETS_PATH}?action=${CREATE_PET_ACTION}`,
          label: 'Novo pet',
        }}
        title="Pets"
        columns={columns}
        rows={petsPage.data?.data ?? []}
        total={petsPage.data?.meta.total ?? 0}
        lastPage={petsPage.data?.meta.lastPage ?? 1}
        isLoading={petsPage.isPending}
        isFetching={petsPage.isFetching}
        state={state}
        itemName={(pet) => pet.name}
        onView={(pet) => router.push(petHref(pet.id))}
        onEdit={setEditing}
        deleteTexts={DELETE_PET_TEXTS}
        onDelete={(pet) => deletePet.mutateAsync(pet.id)}
      />

      <PetFormModal
        open={isCreateOpen}
        onOpenChange={(open) => {
          setIsCreateOpen(open);
          if (!open) void setOwnerId(null);
        }}
        defaultOwnerId={ownerId ?? undefined}
      />
      {editing && (
        <PetFormModal
          open
          onOpenChange={(open) => !open && setEditing(undefined)}
          pet={editing}
        />
      )}
    </>
  );
}
