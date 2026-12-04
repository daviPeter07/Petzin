import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma, ReservationStatus } from '@prisma/client';
import { ResourceNotFoundException } from '@/common/exceptions/resource-not-found.exception';
import { StateConflictException } from '@/common/exceptions/state-conflict.exception';
import { PrismaService } from '@/prisma/prisma.service';
import { StorageService } from '@/storage/storage.service';
import {
  toDbDate,
  todayInTimeZone,
} from '@/utils/functions/calendar-date.function';
import { fromCents, toCents } from '@/utils/functions/money.function';
import {
  pageArgs,
  toPaginated,
  type Paginated,
} from '@/utils/functions/paginate.function';
import { AvailabilityQueryDto } from './dtos/availability-query.dto';
import {
  ListReservationsQueryDto,
  ReservationsSummaryQueryDto,
} from './dtos/list-reservations-query.dto';
import { checkPeriod } from './reservation.rules';
import {
  reservationOrderBy,
  reservationWhere,
  toReservationResponse,
} from './reservation.functions';
import {
  RESERVATION_ERROR_CODES,
  RESERVATION_SELECT,
} from './reservations.constants';
import type {
  AvailabilityResponse,
  ReservationResponse,
  ReservationsSummaryResponse,
} from './types/reservation-response.type';

type Db = Pick<Prisma.TransactionClient, 'reservation' | 'dailyRate'>;

@Injectable()
export class ReservationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    private readonly configService: ConfigService,
  ) {}

  today(now = new Date()): string {
    return todayInTimeZone(
      this.configService.getOrThrow<string>('hotelTimeZone'),
      now,
    );
  }

  toResponse(
    row: Parameters<typeof toReservationResponse>[0],
    today = this.today(),
  ) {
    return toReservationResponse(row, today, (key) =>
      this.storage.publicUrl(key),
    );
  }

  async list(
    query: ListReservationsQueryDto,
  ): Promise<Paginated<ReservationResponse>> {
    const today = this.today();
    const where = reservationWhere(query, today);
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.reservation.findMany({
        where,
        select: RESERVATION_SELECT,
        orderBy: reservationOrderBy(query.sort, query.order),
        ...pageArgs(query),
      }),
      this.prisma.reservation.count({ where }),
    ]);
    return toPaginated(
      rows.map((row) => this.toResponse(row, today)),
      total,
      query,
    );
  }

  async findOne(
    id: string,
    db: Db = this.prisma,
  ): Promise<ReservationResponse> {
    const row = await db.reservation.findUnique({
      where: { id },
      select: RESERVATION_SELECT,
    });
    if (!row) throw new ResourceNotFoundException('Reserva', id);
    return this.toResponse(row);
  }

  async summary({
    from,
  }: ReservationsSummaryQueryDto): Promise<ReservationsSummaryResponse> {
    const todayDate = this.today();
    const today = toDbDate(todayDate);
    const inPeriod = {
      status: ReservationStatus.CONFIRMED,
      ...(from && { checkOut: { gt: toDbDate(from) } }),
    };
    const [period, hostedPets, checkInsToday, checkOutsToday] =
      await this.prisma.$transaction([
        this.prisma.reservation.aggregate({
          where: inPeriod,
          _count: { _all: true },
          _sum: { totalAmount: true },
        }),
        this.prisma.reservationPet.count({
          where: {
            status: ReservationStatus.CONFIRMED,
            checkIn: { lte: today },
            checkOut: { gt: today },
          },
        }),
        this.prisma.reservation.count({
          where: { status: ReservationStatus.CONFIRMED, checkIn: today },
        }),
        this.prisma.reservation.count({
          where: { status: ReservationStatus.CONFIRMED, checkOut: today },
        }),
      ]);

    return {
      today: todayDate,
      reservations: period._count._all,
      revenue: fromCents(toCents(period._sum.totalAmount ?? '0')),
      hostedPets,
      checkInsToday,
      checkOutsToday,
    };
  }

  /** What the front shows before confirming: nights, price and how many kennels are free. */
  async availability(
    { checkIn, checkOut }: AvailabilityQueryDto,
    now = new Date(),
  ): Promise<AvailabilityResponse> {
    const nights = checkPeriod(checkIn, checkOut, this.today(now));
    const [rate, freeKennels] = await Promise.all([
      this.currentDailyRate(),
      this.prisma.kennel.count({
        where: this.freeKennelWhere(checkIn, checkOut),
      }),
    ]);
    return {
      checkIn,
      checkOut,
      nights,
      dailyRate: rate,
      total: fromCents(toCents(rate) * nights),
      freeKennels,
      available: freeKennels > 0,
    };
  }

  freeKennelWhere(checkIn: string, checkOut: string) {
    return {
      active: true,
      reservations: {
        none: {
          status: ReservationStatus.CONFIRMED,
          checkIn: { lt: toDbDate(checkOut) },
          checkOut: { gt: toDbDate(checkIn) },
        },
      },
    };
  }

  async currentDailyRate(db: Db = this.prisma): Promise<string> {
    const rate = await db.dailyRate.findFirst({
      orderBy: { createdAt: 'desc' },
    });
    if (!rate) {
      throw new StateConflictException(
        RESERVATION_ERROR_CODES.NO_DAILY_RATE,
        'O hotel ainda não tem diária definida.',
      );
    }
    return rate.amount.toFixed(2);
  }
}
