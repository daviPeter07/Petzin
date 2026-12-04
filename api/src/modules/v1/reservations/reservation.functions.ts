import { Prisma, ReservationStatus } from '@prisma/client';
import type { SortOrder } from '@/utils/constants/app.constants';
import { fromDbDate, toDbDate } from '@/utils/functions/calendar-date.function';
import type { ListReservationsQueryDto } from './dtos/list-reservations-query.dto';
import type {
  ReservationSortKey,
  ReservationStage,
} from './reservations.constants';
import type { ReservationResponse } from './types/reservation-response.type';

export function stageOf(
  status: ReservationStatus,
  checkIn: string,
  checkOut: string,
  today: string,
): ReservationStage {
  if (status === ReservationStatus.CANCELLED) return 'CANCELLED';
  if (checkIn > today) return 'CONFIRMED';
  if (checkOut > today) return 'IN_PROGRESS';
  return 'COMPLETED';
}

/** Cancelling is only possible before check-in. */
export function canCancel(stage: ReservationStage): boolean {
  return stage === 'CONFIRMED';
}

export function stageWhere(
  stage: ReservationStage,
  today: string,
): Prisma.ReservationWhereInput {
  const day = toDbDate(today);
  switch (stage) {
    case 'CANCELLED':
      return { status: ReservationStatus.CANCELLED };
    case 'CONFIRMED':
      return { status: ReservationStatus.CONFIRMED, checkIn: { gt: day } };
    case 'IN_PROGRESS':
      return {
        status: ReservationStatus.CONFIRMED,
        checkIn: { lte: day },
        checkOut: { gt: day },
      };
    case 'COMPLETED':
      return { status: ReservationStatus.CONFIRMED, checkOut: { lte: day } };
  }
}

export function reservationWhere(
  query: Pick<
    ListReservationsQueryDto,
    | 'search'
    | 'status'
    | 'ownerId'
    | 'petId'
    | 'from'
    | 'to'
    | 'owner'
    | 'pet'
    | 'checkIn'
    | 'checkOut'
    | 'checkInFrom'
    | 'checkInTo'
  >,
  today: string,
): Prisma.ReservationWhereInput {
  const code = query.search?.replace('#', '');
  const and: Prisma.ReservationWhereInput[] = [];

  if (query.status === 'ACTIVE') {
    and.push({ status: ReservationStatus.CONFIRMED });
  } else if (query.status) {
    and.push(stageWhere(query.status, today));
  }
  if (query.ownerId) and.push({ ownerId: query.ownerId });
  if (query.petId) and.push({ pets: { some: { petId: query.petId } } });
  // Stays that touch the period: the ones still running when it starts count too.
  if (query.from) and.push({ checkOut: { gt: toDbDate(query.from) } });
  if (query.to) and.push({ checkIn: { lt: toDbDate(query.to) } });
  if (query.owner) {
    and.push({
      owner: { name: { contains: query.owner, mode: 'insensitive' } },
    });
  }
  if (query.pet) {
    and.push({
      pets: {
        some: { pet: { name: { contains: query.pet, mode: 'insensitive' } } },
      },
    });
  }
  if (query.checkIn) and.push({ checkIn: toDbDate(query.checkIn) });
  if (query.checkInFrom) {
    and.push({ checkIn: { gte: toDbDate(query.checkInFrom) } });
  }
  if (query.checkInTo) {
    and.push({ checkIn: { lte: toDbDate(query.checkInTo) } });
  }
  if (query.checkOut) and.push({ checkOut: toDbDate(query.checkOut) });
  if (query.search) {
    and.push({
      OR: [
        { owner: { name: { contains: query.search, mode: 'insensitive' } } },
        {
          pets: {
            some: {
              pet: { name: { contains: query.search, mode: 'insensitive' } },
            },
          },
        },
        ...(code && /^\d+$/.test(code) ? [{ code: Number(code) }] : []),
      ],
    });
  }
  return and.length ? { AND: and } : {};
}

export function reservationOrderBy(
  sort: ReservationSortKey | undefined,
  order: SortOrder = 'asc',
): Prisma.ReservationOrderByWithRelationInput[] {
  switch (sort) {
    case 'code':
      return [{ code: order }];
    case 'checkIn':
      return [{ checkIn: order }, { code: order }];
    case 'checkOut':
      return [{ checkOut: order }, { code: order }];
    case 'total':
      return [{ totalAmount: order }, { code: 'desc' }];
    default:
      return [{ checkIn: 'desc' }, { code: 'desc' }];
  }
}

type ReservationRow = {
  id: string;
  code: number;
  status: ReservationStatus;
  checkIn: Date;
  checkOut: Date;
  nights: number;
  dailyRate: Prisma.Decimal;
  totalAmount: Prisma.Decimal;
  cancelledAt: Date | null;
  createdAt: Date;
  kennel: { id: string; number: number };
  owner: { id: string; name: string; phone: string };
  pets: {
    pet: {
      id: string;
      name: string;
      species: ReservationResponse['pets'][number]['species'];
      breed: string | null;
      photoKey: string | null;
    };
  }[];
};

export function toReservationResponse(
  row: ReservationRow,
  today: string,
  photoUrl: (key: string) => string,
): ReservationResponse {
  const checkIn = fromDbDate(row.checkIn);
  const checkOut = fromDbDate(row.checkOut);
  const status = stageOf(row.status, checkIn, checkOut, today);

  return {
    id: row.id,
    code: row.code,
    status,
    canCancel: canCancel(status),
    checkIn,
    checkOut,
    nights: row.nights,
    dailyRate: row.dailyRate.toFixed(2),
    total: row.totalAmount.toFixed(2),
    kennel: row.kennel,
    owner: row.owner,
    pets: row.pets.map(({ pet: { photoKey, ...pet } }) => ({
      ...pet,
      photoUrl: photoKey ? photoUrl(photoKey) : null,
    })),
    createdAt: row.createdAt.toISOString(),
    cancelledAt: row.cancelledAt?.toISOString() ?? null,
  };
}
