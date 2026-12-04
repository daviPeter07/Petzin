'use client';

import Link from 'next/link';
import { CalendarXIcon } from 'lucide-react';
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
import { PetAvatar } from '@/components/pet-avatar';
import { DetailsSkeleton } from '@/components/skeleton/page-skeletons';
import { DeleteConfirmDialog } from '@/components/table/delete-confirm-dialog';
import { Button } from '@/components/ui/button';
import { SPECIES_LABELS } from '@/constants/pet';
import { RESERVATION_STATUS } from '@/constants/reservation';
import { useCancelReservation } from '@/hooks/use-reservations';
import { formatCurrencyBR, formatDateBR, formatDateTimeBR } from '@/lib/format';
import { formatPhoneDisplay } from '@/utils/form-fields';
import {
  CANCEL_RESERVATION_TEXTS,
  RESERVATIONS_PATH,
} from '../../utils/constants';
import { petNames, useReservation } from '../../utils/functions';

export function ReservationDetailsView({ id }: { id: string }) {
  const { data: reservation, isPending } = useReservation(id);
  const cancelReservation = useCancelReservation();
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const back = (
    <DetailsBackLink href={RESERVATIONS_PATH} label="Voltar para as reservas" />
  );

  if (isPending) return <DetailsSkeleton label="Carregando reserva" />;

  if (!reservation) {
    return (
      <DetailsNotFound
        back={back}
        title="Reserva não encontrada"
        description="Confira o número da reserva ou volte para a lista."
      />
    );
  }

  return (
    <div className="space-y-6">
      {back}

      <DetailsHeader
        title={`Reserva #${reservation.code}`}
        description={`${petNames(reservation)} no canil ${reservation.kennel.number}.`}
        status={<StatusChip {...RESERVATION_STATUS[reservation.status]} />}
        actions={
          reservation.canCancel && (
            <Button
              variant="outline"
              className="text-destructive hover:text-destructive"
              onClick={() => setIsCancelOpen(true)}
            >
              <CalendarXIcon />
              Cancelar reserva
            </Button>
          )
        }
      />

      <DetailsSection title="Dados da reserva">
        <DetailsField label="Entrada">
          {formatDateBR(reservation.checkIn)}
        </DetailsField>
        <DetailsField label="Saída">
          {formatDateBR(reservation.checkOut)}
        </DetailsField>
        <DetailsField label="Canil">{reservation.kennel.number}</DetailsField>
        <DetailsField label="Reservada em">
          {formatDateTimeBR(reservation.createdAt)}
        </DetailsField>
        <DetailsField label="Tutor">
          <Link
            href={`/owners/${reservation.owner.id}`}
            className="hover:underline"
          >
            {reservation.owner.name}
          </Link>
        </DetailsField>
        <DetailsField label="Telefone">
          {formatPhoneDisplay(reservation.owner.phone)}
        </DetailsField>
        {reservation.cancelledAt && (
          <DetailsField label="Cancelada em">
            {formatDateTimeBR(reservation.cancelledAt)}
          </DetailsField>
        )}
      </DetailsSection>

      <div className="grid gap-6 lg:grid-cols-2">
        <DetailsCard title="Pets hospedados">
          <ul className="divide-y">
            {reservation.pets.map((pet) => (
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
        </DetailsCard>

        <DetailsCard title="Valores">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Diária do canil</dt>
              <dd>{formatCurrencyBR(reservation.dailyRate)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Diárias</dt>
              <dd>{reservation.nights}</dd>
            </div>
            <div className="flex justify-between gap-3 border-t pt-2 text-base font-semibold">
              <dt>Total</dt>
              <dd className="text-primary">
                {formatCurrencyBR(reservation.total)}
              </dd>
            </div>
          </dl>
        </DetailsCard>
      </div>

      <DeleteConfirmDialog
        open={isCancelOpen}
        onOpenChange={setIsCancelOpen}
        {...CANCEL_RESERVATION_TEXTS}
        itemName={`Reserva #${reservation.code} · ${petNames(reservation)}`}
        onConfirm={async () => {
          await cancelReservation.mutateAsync(reservation.id);
        }}
      />
    </div>
  );
}
