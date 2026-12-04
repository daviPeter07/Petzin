'use client';

import {
  keepPreviousData,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import {
  BanknoteIcon,
  CalendarCheckIcon,
  HouseIcon,
  LogInIcon,
} from 'lucide-react';
import type { SummaryCard } from '@/components/summary-cards';
import type { Period } from '@/constants/period';
import { fetchHotelToday } from '@/hooks/use-calendar';
import { petsQueryKey } from '@/hooks/use-pets';
import { reservationsQueryKey } from '@/hooks/use-reservations';
import type { TableState } from '@/hooks/use-table-state';
import { formatCurrencyBR } from '@/lib/format';
import type {
  Reservation,
  ReservationPayload,
  ReservationsSummary,
} from '@/schemas/reservation';
import { petsService } from '@/services/pets';
import { reservationsService } from '@/services/reservations';
import {
  isCalendarDate,
  nightsBetween,
  shiftDate,
} from '@/utils/calendar-date';
import { toListParams } from '@/utils/table';
import { RESERVATIONS_PATH } from './constants';
import type { ReservationFormValues } from './types';

/** First day of the period: stays still in the hotel from then on count. Today comes from the API when fetching. */
const periodStart = async (queryClient: QueryClient, period: Period) =>
  period === 'all'
    ? undefined
    : shiftDate(await fetchHotelToday(queryClient), -Number(period));

export function useReservationsPage(state: TableState, period: Period) {
  const queryClient = useQueryClient();
  const params = toListParams(state);
  return useQuery({
    queryKey: [...reservationsQueryKey, 'list', params, period],
    queryFn: async ({ signal }) =>
      reservationsService.list(
        { ...params, from: await periodStart(queryClient, period) },
        signal,
      ),
    placeholderData: keepPreviousData,
  });
}

export function useReservationsSummary(period: Period) {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: [...reservationsQueryKey, 'summary', period],
    queryFn: async ({ signal }) =>
      reservationsService.summary(
        await periodStart(queryClient, period),
        signal,
      ),
  });
}

export function useReservation(id: string) {
  return useQuery({
    queryKey: [...reservationsQueryKey, 'details', id],
    queryFn: ({ signal }) => reservationsService.get(id, signal),
    retry: false,
  });
}

export function useOwnerPets(ownerId: string) {
  const params = { ownerId, perPage: 100, sort: 'name', order: 'asc' } as const;
  return useQuery({
    queryKey: [...petsQueryKey, 'list', params],
    queryFn: ({ signal }) => petsService.list(params, signal),
    enabled: Boolean(ownerId),
  });
}

/** Price and free kennels for the chosen dates, as soon as they make a valid stay. */
export function useAvailability(checkIn: string, checkOut: string) {
  const ready =
    isCalendarDate(checkIn) &&
    isCalendarDate(checkOut) &&
    nightsBetween(checkIn, checkOut) > 0;
  return useQuery({
    queryKey: [...reservationsQueryKey, 'availability', checkIn, checkOut],
    queryFn: ({ signal }) =>
      reservationsService.availability(checkIn, checkOut, signal),
    enabled: ready,
    retry: false,
  });
}

/** "Pets hospedados agora" and "Entradas hoje" filter the table. */
export function reservationSummaryCards(
  summary?: ReservationsSummary,
  filters: Record<string, string> = {},
): SummaryCard[] {
  const today = summary?.today;
  const filterLink = (applied: Record<string, string>) => {
    const active = Object.entries(applied).every(
      ([key, value]) => filters[key] === value,
    );
    return {
      href: `${RESERVATIONS_PATH}?${new URLSearchParams(applied)}`,
      active,
    };
  };
  return [
    {
      key: 'reservations',
      label: 'Reservas no período',
      value: String(summary?.reservations ?? 0),
      icon: CalendarCheckIcon,
    },
    {
      key: 'hosted',
      label: 'Pets hospedados agora',
      value: String(summary?.hostedPets ?? 0),
      icon: HouseIcon,
      ...filterLink({ status: 'IN_PROGRESS' }),
    },
    {
      key: 'checkIns',
      label: 'Reservas com entrada hoje',
      value: String(summary?.checkInsToday ?? 0),
      icon: LogInIcon,
      // Cancelled ones aren't counted, so they don't show up either.
      ...(today && filterLink({ status: 'ACTIVE', checkIn: today })),
    },
    {
      key: 'revenue',
      label: 'Receita no período',
      value: formatCurrencyBR(summary?.revenue ?? '0'),
      icon: BanknoteIcon,
    },
  ];
}

export const EMPTY_RESERVATION: ReservationFormValues = {
  ownerId: '',
  petIds: [],
  checkIn: '',
  checkOut: '',
};

export function toReservationPayload(
  values: ReservationFormValues,
): ReservationPayload {
  return { ...values };
}

export function reservationHref(id: string) {
  return `/reservations/${id}`;
}

export function petNames(reservation: Pick<Reservation, 'pets'>) {
  return reservation.pets.map((pet) => pet.name).join(' e ');
}

/** The kennel's card on the Canis board; the hash scrolls to it and highlights it. */
export function kennelHref(number: number) {
  return `/kennels#canil-${number}`;
}
