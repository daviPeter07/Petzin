'use client';

import Link from 'next/link';
import { DetailsCard } from '@/components/details/details-page';
import { StatusChip } from '@/components/details/status-chip';
import { Skeleton } from '@/components/ui/skeleton';
import { RESERVATION_STATUS } from '@/constants/reservation';
import { useStays } from '@/hooks/use-reservations';
import { formatCurrencyBR, formatDateBR } from '@/lib/format';

type StaysCardProps = {
  title: string;
  filter: { ownerId: string } | { petId: string };
  /** On the owner's page, each line also says which pets stayed. */
  showPets?: boolean;
};

/** The latest stays of an owner or a pet, linking to each reservation. */
export function StaysCard({ title, filter, showPets = false }: StaysCardProps) {
  const { data, isPending, isError } = useStays(filter);
  const stays = data?.data ?? [];

  return (
    <DetailsCard title={title}>
      {isPending ? (
        <div
          role="status"
          aria-label="Carregando hospedagens"
          className="space-y-3"
        >
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-4/5" />
        </div>
      ) : isError ? (
        <p className="text-destructive text-sm">
          Não foi possível carregar as hospedagens.
        </p>
      ) : stays.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          Nenhuma hospedagem ainda.
        </p>
      ) : (
        <ul className="divide-y">
          {stays.map((stay) => (
            <li
              key={stay.id}
              className="flex items-center justify-between gap-3 py-2.5"
            >
              <div className="min-w-0">
                <Link
                  href={`/reservations/${stay.id}`}
                  className="font-medium hover:underline"
                >
                  Reserva #{stay.code}
                  {showPets &&
                    ` · ${stay.pets.map((pet) => pet.name).join(' e ')}`}
                </Link>
                <p className="text-muted-foreground text-sm">
                  {formatDateBR(stay.checkIn)} a {formatDateBR(stay.checkOut)} ·
                  Canil {stay.kennel.number} · {formatCurrencyBR(stay.total)}
                </p>
              </div>
              <StatusChip {...RESERVATION_STATUS[stay.status]} />
            </li>
          ))}
        </ul>
      )}
    </DetailsCard>
  );
}
