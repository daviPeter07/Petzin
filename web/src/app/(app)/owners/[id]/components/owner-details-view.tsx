'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PencilIcon, Trash2Icon } from 'lucide-react';
import { useState } from 'react';
import {
  DetailsBackLink,
  DetailsCard,
  DetailsField,
  DetailsHeader,
  DetailsNotFound,
  DetailsSection,
} from '@/components/details/details-page';
import { PetAvatar } from '@/components/pet-avatar';
import { StaysCard } from '@/components/stays-card';
import { DetailsSkeleton } from '@/components/skeleton/page-skeletons';
import { DeleteConfirmDialog } from '@/components/table/delete-confirm-dialog';
import { Button } from '@/components/ui/button';
import { SPECIES_LABELS } from '@/constants/pet';
import { useDeleteOwner } from '@/hooks/use-owners';
import { formatDateBR } from '@/lib/format';
import { formatPhoneDisplay } from '@/utils/form-fields';
import { OwnerFormModal } from '../../components/owner-form-modal';
import { DELETE_OWNER_TEXTS, OWNERS_PATH } from '../../utils/constants';
import { useOwner } from '../../utils/functions';

export function OwnerDetailsView({ id }: { id: string }) {
  const router = useRouter();
  const { data: owner, isPending } = useOwner(id);
  const deleteOwner = useDeleteOwner();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const back = (
    <DetailsBackLink href={OWNERS_PATH} label="Voltar para os tutores" />
  );

  if (isPending) return <DetailsSkeleton label="Carregando tutor" />;

  if (!owner) {
    return (
      <DetailsNotFound
        back={back}
        title="Tutor não encontrado"
        description="Ele pode ter sido excluído. Volte para a lista e escolha outro."
      />
    );
  }

  return (
    <div className="space-y-6">
      {back}

      <DetailsHeader
        title={`Detalhes de ${owner.name}`}
        description="Dados de contato, pets e reservas do tutor."
        actions={
          <>
            <Button variant="outline" onClick={() => setIsEditOpen(true)}>
              <PencilIcon />
              Editar
            </Button>
            <Button
              variant="outline"
              className="text-destructive hover:text-destructive"
              onClick={() => setIsDeleteOpen(true)}
            >
              <Trash2Icon />
              Excluir
            </Button>
          </>
        }
      />

      <DetailsSection title="Dados do tutor">
        <DetailsField label="Nome">{owner.name}</DetailsField>
        <DetailsField label="Telefone">
          {formatPhoneDisplay(owner.phone)}
        </DetailsField>
        <DetailsField label="Pets">{owner.petsCount}</DetailsField>
        <DetailsField label="Cadastrado em">
          {formatDateBR(owner.createdAt)}
        </DetailsField>
      </DetailsSection>

      <DetailsCard
        title="Pets"
        action={
          <Link
            href={`/pets?action=create&ownerId=${owner.id}`}
            className="text-primary text-sm font-medium hover:underline"
          >
            Cadastrar pet
          </Link>
        }
      >
        {owner.pets.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            Nenhum pet cadastrado.
          </p>
        ) : (
          <ul className="divide-y">
            {owner.pets.map((pet) => (
              <li
                key={pet.id}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <Link
                  href={`/pets/${pet.id}`}
                  className="inline-flex items-center gap-2.5 font-medium hover:underline"
                >
                  <PetAvatar
                    name={pet.name}
                    species={pet.species}
                    photoUrl={pet.photoUrl}
                  />
                  {pet.name}
                </Link>
                <span className="text-muted-foreground text-sm">
                  {SPECIES_LABELS[pet.species]}
                  {pet.breed && ` · ${pet.breed}`}
                </span>
              </li>
            ))}
          </ul>
        )}
      </DetailsCard>

      <StaysCard title="Reservas" filter={{ ownerId: owner.id }} showPets />

      <OwnerFormModal
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        owner={owner}
      />

      <DeleteConfirmDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        {...DELETE_OWNER_TEXTS}
        itemName={owner.name}
        onConfirm={async () => {
          await deleteOwner.mutateAsync(owner.id);
          router.push(OWNERS_PATH);
        }}
      />
    </div>
  );
}
