'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PencilIcon, PlusIcon, Trash2Icon } from 'lucide-react';
import { useState } from 'react';
import {
  DetailsBackLink,
  DetailsCard,
  DetailsField,
  DetailsHeader,
  DetailsNotFound,
  DetailsSection,
} from '@/components/details/details-page';
import { StatusChip } from '@/components/details/status-chip';
import { StaysCard } from '@/components/stays-card';
import { DetailsSkeleton } from '@/components/skeleton/page-skeletons';
import { DeleteConfirmDialog } from '@/components/table/delete-confirm-dialog';
import { Button } from '@/components/ui/button';
import { SPECIES_LABELS } from '@/constants/pet';
import { useDeletePet } from '@/hooks/use-pets';
import { formatDateBR } from '@/lib/format';
import { formatPhoneDisplay } from '@/utils/form-fields';
import { PetFormModal } from '../../components/pet-form-modal';
import { DELETE_PET_TEXTS, PETS_PATH } from '../../utils/constants';
import { usePet } from '../../utils/functions';
import { HealthRecordModal } from './health-record-modal';
import { HealthRecordTimeline } from './health-record-timeline';
import { PetPhoto } from './pet-photo';

export function PetDetailsView({ id }: { id: string }) {
  const router = useRouter();
  const { data: pet, isPending } = usePet(id);
  const deletePet = useDeletePet();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isRecordOpen, setIsRecordOpen] = useState(false);
  const back = <DetailsBackLink href={PETS_PATH} label="Voltar para os pets" />;

  if (isPending) return <DetailsSkeleton label="Carregando pet" />;

  if (!pet) {
    return (
      <DetailsNotFound
        back={back}
        title="Pet não encontrado"
        description="Ele pode ter sido excluído. Volte para a lista e escolha outro."
      />
    );
  }

  return (
    <div className="space-y-6">
      {back}

      <DetailsHeader
        title={`Detalhes de ${pet.name}`}
        description="Ficha, histórico médico e hospedagens do pet."
        status={
          <StatusChip tone="success" label={SPECIES_LABELS[pet.species]} />
        }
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

      <div className="grid gap-6 lg:grid-cols-[15rem_1fr] lg:items-start">
        <PetPhoto pet={pet} />
        <DetailsSection title="Dados do pet">
          <DetailsField label="Nome">{pet.name}</DetailsField>
          <DetailsField label="Espécie">
            {SPECIES_LABELS[pet.species]}
          </DetailsField>
          <DetailsField label="Raça">{pet.breed ?? '-'}</DetailsField>
          <DetailsField label="Cadastrado em">
            {formatDateBR(pet.createdAt)}
          </DetailsField>
          <DetailsField label="Tutor">
            <Link href={`/owners/${pet.owner.id}`} className="hover:underline">
              {pet.owner.name}
            </Link>
          </DetailsField>
          <DetailsField label="Telefone do tutor">
            {formatPhoneDisplay(pet.owner.phone)}
          </DetailsField>
        </DetailsSection>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <DetailsCard
          title="Histórico médico"
          action={
            <Button
              size="sm"
              variant="outline"
              onClick={() => setIsRecordOpen(true)}
            >
              <PlusIcon />
              Registrar
            </Button>
          }
        >
          <HealthRecordTimeline petId={pet.id} />
        </DetailsCard>

        <StaysCard title="Hospedagens" filter={{ petId: pet.id }} />
      </div>

      <PetFormModal open={isEditOpen} onOpenChange={setIsEditOpen} pet={pet} />
      <HealthRecordModal
        petId={pet.id}
        open={isRecordOpen}
        onOpenChange={setIsRecordOpen}
      />

      <DeleteConfirmDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        {...DELETE_PET_TEXTS}
        itemName={pet.name}
        onConfirm={async () => {
          await deletePet.mutateAsync(pet.id);
          router.push(PETS_PATH);
        }}
      />
    </div>
  );
}
