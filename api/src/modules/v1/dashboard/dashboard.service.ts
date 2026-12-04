import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ReservationStatus } from '@prisma/client';
import { PrismaService } from '@/prisma/prisma.service';
import {
  fromDbDate,
  toDbDate,
  todayInTimeZone,
} from '@/utils/functions/calendar-date.function';
import { fromCents, toCents } from '@/utils/functions/money.function';
import { DASHBOARD_MONTHS } from './dashboard.constants';
import {
  inWindow,
  lastMonths,
  periodWindows,
  reservationsByMonth,
  revenueByDay,
} from './dashboard.functions';
import { DashboardQueryDto } from './dtos/dashboard-query.dto';
import type { DashboardResponse } from './types/dashboard-response.type';

const CONFIRMED = ReservationStatus.CONFIRMED;

@Injectable()
export class DashboardService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async overview(
    { period }: DashboardQueryDto,
    now = new Date(),
  ): Promise<DashboardResponse> {
    const today = todayInTimeZone(
      this.configService.getOrThrow<string>('hotelTimeZone'),
      now,
    );
    const months = lastMonths(today, DASHBOARD_MONTHS);
    const day = toDbDate(today);
    const { current, previous } =
      period === 'all'
        ? {
            current: { from: await this.firstCheckIn(today), to: today },
            previous: null,
          }
        : periodWindows(today, Number(period));
    // One read covers both periods and the monthly chart.
    const since = [previous?.from ?? current.from, `${months[0]}-01`].sort()[0];

    const [stays, kennels, checkIns, checkOuts, species] =
      await this.prisma.$transaction([
        this.prisma.reservation.findMany({
          where: {
            status: CONFIRMED,
            checkIn: { gte: toDbDate(since), lte: day },
          },
          select: { checkIn: true, totalAmount: true },
        }),
        this.prisma.kennel.findMany({
          select: {
            active: true,
            _count: {
              select: {
                reservations: {
                  where: {
                    status: CONFIRMED,
                    checkIn: { lte: day },
                    checkOut: { gt: day },
                  },
                },
              },
            },
          },
        }),
        this.prisma.reservationPet.count({
          where: { status: CONFIRMED, checkIn: day },
        }),
        this.prisma.reservationPet.count({
          where: { status: CONFIRMED, checkOut: day },
        }),
        this.prisma.reservationPet.findMany({
          where: {
            status: CONFIRMED,
            checkIn: { gte: toDbDate(current.from), lte: day },
          },
          select: {
            pet: { select: { species: { select: { id: true, name: true } } } },
          },
        }),
      ]);

    const rows = stays.map((stay) => ({
      checkIn: fromDbDate(stay.checkIn),
      totalCents: toCents(stay.totalAmount.toFixed(2)),
    }));
    const inCurrent = rows.filter((row) => inWindow(row.checkIn, current));
    const inPrevious = previous
      ? rows.filter((row) => inWindow(row.checkIn, previous))
      : null;
    const sum = (list: typeof rows) =>
      fromCents(list.reduce((total, row) => total + row.totalCents, 0));

    const occupied = kennels.filter(
      (kennel) => kennel._count.reservations > 0,
    ).length;
    const bySpecies = new Map<
      string,
      { species: { id: string; name: string }; stays: number }
    >();
    for (const { pet } of species) {
      const entry = bySpecies.get(pet.species.id) ?? {
        species: pet.species,
        stays: 0,
      };
      entry.stays += 1;
      bySpecies.set(pet.species.id, entry);
    }

    return {
      today,
      comparison: { current, previous },
      revenue: {
        current: sum(inCurrent),
        previous: inPrevious && sum(inPrevious),
      },
      reservations: {
        current: inCurrent.length,
        previous: inPrevious?.length ?? null,
      },
      checkInsToday: checkIns,
      checkOutsToday: checkOuts,
      revenueByDay: revenueByDay(inCurrent, current),
      reservationsByMonth: reservationsByMonth(
        rows
          .map((row) => row.checkIn)
          .filter((checkIn) => checkIn >= `${months[0]}-01`),
        months,
      ),
      occupancy: {
        occupied,
        free: kennels.filter(
          (kennel) => kennel.active && kennel._count.reservations === 0,
        ).length,
        inactive: kennels.filter(
          (kennel) => !kennel.active && kennel._count.reservations === 0,
        ).length,
      },
      staysBySpecies: [...bySpecies.values()].sort((a, b) => b.stays - a.stays),
    };
  }

  /** Start of the whole history: the first stay's check-in, or today when there is none yet. */
  private async firstCheckIn(today: string): Promise<string> {
    const first = await this.prisma.reservation.findFirst({
      where: { status: CONFIRMED, checkIn: { lte: toDbDate(today) } },
      orderBy: { checkIn: 'asc' },
      select: { checkIn: true },
    });
    return first ? fromDbDate(first.checkIn) : today;
  }
}
