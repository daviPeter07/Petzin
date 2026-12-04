'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { PageHeader } from '@/components/layout/page-header';
import { SummaryCards } from '@/components/summary-cards';
import {
  ServerTable,
  type ServerColumn,
} from '@/components/table/server-table';
import { useDeleteOwner } from '@/hooks/use-owners';
import { useTableState } from '@/hooks/use-table-state';
import { useUrlAction } from '@/hooks/use-url-action';
import { formatDateBR } from '@/lib/format';
import type { Owner } from '@/schemas/owner';
import { formatPhoneDisplay } from '@/utils/form-fields';
import {
  CREATE_OWNER_ACTION,
  DELETE_OWNER_TEXTS,
  OWNERS_FILTER_KEYS,
  OWNERS_PATH,
} from '../utils/constants';
import {
  ownerHref,
  ownerSummaryCards,
  useOwnersPage,
  useOwnersSummary,
} from '../utils/functions';
import { OwnerFormModal } from './owner-form-modal';

const COLUMNS: ServerColumn<Owner>[] = [
  {
    key: 'name',
    header: 'Nome',
    sortKey: 'name',
    filter: { key: 'search', type: 'text', placeholder: 'Nome ou telefone' },
    cell: (owner) => (
      <Link href={ownerHref(owner.id)} className="font-medium hover:underline">
        {owner.name}
      </Link>
    ),
  },
  {
    key: 'phone',
    header: 'Telefone',
    cell: (owner) => formatPhoneDisplay(owner.phone),
  },
  {
    key: 'pets',
    header: 'Pets',
    sortKey: 'petsCount',
    cell: (owner) => owner.petsCount,
  },
  {
    key: 'createdAt',
    header: 'Cadastro',
    sortKey: 'createdAt',
    cell: (owner) => formatDateBR(owner.createdAt),
  },
];

export function OwnersView() {
  const router = useRouter();
  const state = useTableState(OWNERS_FILTER_KEYS);
  const ownersPage = useOwnersPage(state);
  const summary = useOwnersSummary();
  const deleteOwner = useDeleteOwner();
  const [isCreateOpen, setIsCreateOpen] = useUrlAction(CREATE_OWNER_ACTION);
  const [editing, setEditing] = useState<Owner>();

  return (
    <>
      <PageHeader
        title="Tutores"
        description="Quem traz os pets, com telefone para contato."
        primaryAction={{
          href: `${OWNERS_PATH}?action=${CREATE_OWNER_ACTION}`,
          label: 'Novo tutor',
        }}
      />

      <SummaryCards
        cards={ownerSummaryCards(summary.data)}
        isLoading={summary.isPending}
      />

      <ServerTable
        title="Tutores"
        columns={COLUMNS}
        rows={ownersPage.data?.data ?? []}
        total={ownersPage.data?.meta.total ?? 0}
        lastPage={ownersPage.data?.meta.lastPage ?? 1}
        isLoading={ownersPage.isPending}
        isFetching={ownersPage.isFetching}
        state={state}
        itemName={(owner) => owner.name}
        onView={(owner) => router.push(ownerHref(owner.id))}
        onEdit={setEditing}
        deleteTexts={DELETE_OWNER_TEXTS}
        onDelete={(owner) => deleteOwner.mutateAsync(owner.id)}
      />

      <OwnerFormModal open={isCreateOpen} onOpenChange={setIsCreateOpen} />
      {editing && (
        <OwnerFormModal
          open
          onOpenChange={(open) => !open && setEditing(undefined)}
          owner={editing}
        />
      )}
    </>
  );
}
