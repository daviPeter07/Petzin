'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PeriodFilter } from '@/components/filters/period-filter';
import { StatusChip } from '@/components/details/status-chip';
import { PageHeader } from '@/components/layout/page-header';
import { SummaryCards } from '@/components/summary-cards';
import {
  ServerTable,
  type ServerColumn,
} from '@/components/table/server-table';
import {
  RESERVATION_STATUS,
  RESERVATION_STATUS_OPTIONS,
} from '@/constants/reservation';
import { usePeriod } from '@/hooks/use-period';
import { useCancelReservation } from '@/hooks/use-reservations';
import { useTableState } from '@/hooks/use-table-state';
import { useUrlAction } from '@/hooks/use-url-action';
import { formatCurrencyBR, formatDateBR } from '@/lib/format';
import type { Reservation } from '@/schemas/reservation';
import {
  CANCEL_RESERVATION_TEXTS,
  CREATE_RESERVATION_ACTION,
  RESERVATIONS_FILTER_KEYS,
  RESERVATIONS_PATH,
} from '../utils/constants';
import {
  petNames,
  reservationHref,
  reservationSummaryCards,
  useReservationsPage,
  useReservationsSummary,
} from '../utils/functions';
import { ReservationFormModal } from './reservation-form-modal';

const COLUMNS: ServerColumn<Reservation>[] = [
  {
    key: 'code',
    header: 'Reserva',
    sortKey: 'code',
    cell: (reservation) => (
      <Link
        href={reservationHref(reservation.id)}
        className="font-medium hover:underline"
      >
        #{reservation.code}
      </Link>
    ),
  },
  {
    key: 'pets',
    header: 'Pets e tutor',
    filter: { key: 'search', type: 'text', placeholder: 'Pet, tutor ou nº' },
    cell: (reservation) => (
      <div className="flex flex-col">
        <span className="font-medium">{petNames(reservation)}</span>
        <span className="text-muted-foreground text-xs">
          {reservation.owner.name}
        </span>
      </div>
    ),
  },
  {
    key: 'kennel',
    header: 'Canil',
    cell: (reservation) => reservation.kennel.number,
  },
  {
    key: 'checkIn',
    header: 'Período',
    sortKey: 'checkIn',
    cell: (reservation) => (
      <span className="whitespace-nowrap">
        {formatDateBR(reservation.checkIn)} a{' '}
        {formatDateBR(reservation.checkOut)}
      </span>
    ),
  },
  {
    key: 'total',
    header: 'Total',
    sortKey: 'total',
    cell: (reservation) => (
      <span className="whitespace-nowrap">
        {formatCurrencyBR(reservation.total)}
        <span className="text-muted-foreground ml-1 text-xs">
          ({reservation.nights}{' '}
          {reservation.nights === 1 ? 'diária' : 'diárias'})
        </span>
      </span>
    ),
  },
  {
    key: 'status',
    header: 'Status',
    filter: {
      key: 'status',
      type: 'select',
      options: RESERVATION_STATUS_OPTIONS,
    },
    cell: (reservation) => (
      <StatusChip {...RESERVATION_STATUS[reservation.status]} />
    ),
  },
];

export function ReservationsView() {
  const router = useRouter();
  const state = useTableState(RESERVATIONS_FILTER_KEYS);
  const [period] = usePeriod();
  const reservationsPage = useReservationsPage(state, period);
  const summary = useReservationsSummary(period);
  const cancelReservation = useCancelReservation();
  const [isCreateOpen, setIsCreateOpen] = useUrlAction(
    CREATE_RESERVATION_ACTION,
  );

  return (
    <>
      <PageHeader
        title="Reservas"
        description="Hospedagens dos últimos dias e as que estão por vir."
        primaryAction={{
          href: `${RESERVATIONS_PATH}?action=${CREATE_RESERVATION_ACTION}`,
          label: 'Nova reserva',
        }}
      />

      <SummaryCards
        cards={reservationSummaryCards(summary.data)}
        isLoading={summary.isPending}
      />

      <ServerTable
        title="Reservas"
        columns={COLUMNS}
        rows={reservationsPage.data?.data ?? []}
        total={reservationsPage.data?.meta.total ?? 0}
        lastPage={reservationsPage.data?.meta.lastPage ?? 1}
        isLoading={reservationsPage.isPending}
        isFetching={reservationsPage.isFetching}
        state={state}
        toolbar={<PeriodFilter className="sm:min-w-48" />}
        itemName={(reservation) =>
          `Reserva #${reservation.code} · ${petNames(reservation)}`
        }
        onView={(reservation) => router.push(reservationHref(reservation.id))}
        canDelete={(reservation) => reservation.canCancel}
        deleteTexts={CANCEL_RESERVATION_TEXTS}
        onDelete={async (reservation) => {
          await cancelReservation.mutateAsync(reservation.id);
        }}
      />

      <ReservationFormModal
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onCreated={(reservation) =>
          router.push(reservationHref(reservation.id))
        }
      />
    </>
  );
}
