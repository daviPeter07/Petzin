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
    const { current, previous } = periodWindows(today, Number(period));
    const months = lastMonths(today, DASHBOARD_MONTHS);
    const day = toDbDate(today);
    // One read covers both periods and the monthly chart.
    const since = [previous.from, `${months[0]}-01`].sort()[0];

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
          select: { pet: { select: { species: true } } },
        }),
      ]);

    const rows = stays.map((stay) => ({
      checkIn: fromDbDate(stay.checkIn),
      totalCents: toCents(stay.totalAmount.toFixed(2)),
    }));
    const inCurrent = rows.filter((row) => inWindow(row.checkIn, current));
    const inPrevious = rows.filter((row) => inWindow(row.checkIn, previous));
    const sum = (list: typeof rows) =>
      fromCents(list.reduce((total, row) => total + row.totalCents, 0));

    const occupied = kennels.filter(
      (kennel) => kennel._count.reservations > 0,
    ).length;
    const bySpecies = new Map<string, number>();
    for (const { pet } of species)
      bySpecies.set(pet.species, (bySpecies.get(pet.species) ?? 0) + 1);

    return {
      revenue: { current: sum(inCurrent), previous: sum(inPrevious) },
      reservations: { current: inCurrent.length, previous: inPrevious.length },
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
      staysBySpecies: [...bySpecies]
        .map(([key, stays]) => ({
          species:
            key as DashboardResponse['staysBySpecies'][number]['species'],
          stays,
        }))
        .sort((a, b) => b.stays - a.stays),
    };
  }
}
