import { Injectable } from '@nestjs/common';
import { Prisma, ReservationStatus } from '@prisma/client';
import { ResourceNotFoundException } from '@/common/exceptions/resource-not-found.exception';
import { StateConflictException } from '@/common/exceptions/state-conflict.exception';
import { PrismaService } from '@/prisma/prisma.service';
import { toDbDate } from '@/utils/functions/calendar-date.function';
import { fromCents, toCents } from '@/utils/functions/money.function';
import {
  getPostgresErrorCode,
  POSTGRES_ERROR,
} from '@/utils/helpers/prisma-error.helper';
import { CreateReservationDto } from '../dtos/create-reservation.dto';
import { checkPeriod, checkPetGroup } from '../reservation.rules';
import {
  RESERVATION_ERROR_CODES as CODES,
  SCHEDULE_LOCK_KEY,
  SCHEDULE_LOCK_TIMEOUT,
} from '../reservations.constants';
import { ReservationsService } from '../reservations.service';
import type { ReservationResponse } from '../types/reservation-response.type';

const formatBR = (date: string) => date.split('-').reverse().join('/');

@Injectable()
export class CreateReservationUseCase {
  constructor(
    private readonly prisma: PrismaService,
    private readonly reservations: ReservationsService,
  ) {}

  async execute(
    dto: CreateReservationDto,
    now = new Date(),
  ): Promise<ReservationResponse> {
    const today = this.reservations.today(now);
    try {
      return await this.prisma.$transaction(
        async (tx) => {
          // Schedule decisions happen one at a time; the lock ends with the transaction.
          await tx.$executeRawUnsafe(
            `SET LOCAL lock_timeout = '${SCHEDULE_LOCK_TIMEOUT}'`,
          );
          await tx.$executeRaw`SELECT pg_advisory_xact_lock(${SCHEDULE_LOCK_KEY}::bigint)`;
          return this.book(tx, dto, today);
        },
        { maxWait: 10_000, timeout: 15_000 },
      );
    } catch (error) {
      if (getPostgresErrorCode(error) === POSTGRES_ERROR.LOCK_NOT_AVAILABLE) {
        throw new StateConflictException(
          CODES.SCHEDULE_BUSY,
          'A agenda está ocupada com outra reserva. Tente de novo em instantes.',
        );
      }
      throw error;
    }
  }

  private async book(
    tx: Prisma.TransactionClient,
    { ownerId, petIds, checkIn, checkOut }: CreateReservationDto,
    today: string,
  ): Promise<ReservationResponse> {
    const owner = await tx.owner.findUnique({
      where: { id: ownerId },
      select: { id: true },
    });
    if (!owner) throw new ResourceNotFoundException('Tutor', ownerId);

    const pets = await tx.pet.findMany({
      where: { id: { in: petIds } },
      select: {
        id: true,
        name: true,
        ownerId: true,
        species: { select: { canShareKennel: true } },
      },
    });
    const missing = petIds.find((id) => !pets.some((pet) => pet.id === id));
    if (missing) throw new ResourceNotFoundException('Pet', missing);

    const nights = checkPeriod(checkIn, checkOut, today);
    checkPetGroup(pets, ownerId);

    const period = {
      checkIn: { lt: toDbDate(checkOut) },
      checkOut: { gt: toDbDate(checkIn) },
    };
    const busy = await tx.reservationPet.findFirst({
      where: {
        petId: { in: petIds },
        status: ReservationStatus.CONFIRMED,
        ...period,
      },
      select: {
        pet: { select: { name: true } },
        reservation: { select: { code: true } },
      },
    });
    if (busy) {
      throw new StateConflictException(
        CODES.PET_ALREADY_BOOKED,
        `${busy.pet.name} já está na reserva #${busy.reservation.code} nesse período.`,
        { reservationCode: busy.reservation.code },
      );
    }

    const kennel = await tx.kennel.findFirst({
      where: this.reservations.freeKennelWhere(checkIn, checkOut),
      orderBy: { number: 'asc' },
      select: { id: true },
    });
    if (!kennel) {
      throw new StateConflictException(
        CODES.HOTEL_FULL,
        `Não há canil livre entre ${formatBR(checkIn)} e ${formatBR(checkOut)}.`,
        { checkIn, checkOut },
      );
    }

    const dailyRate = await this.reservations.currentDailyRate(tx);
    const reservation = await tx.reservation.create({
      data: {
        ownerId,
        kennelId: kennel.id,
        checkIn: toDbDate(checkIn),
        checkOut: toDbDate(checkOut),
        nights,
        dailyRate,
        totalAmount: fromCents(toCents(dailyRate) * nights),
      },
      select: { id: true },
    });
    await tx.reservationPet.createMany({
      data: petIds.map((petId, index) => ({
        reservationId: reservation.id,
        petId,
        ownerId,
        slot: index + 1,
        checkIn: toDbDate(checkIn),
        checkOut: toDbDate(checkOut),
        status: ReservationStatus.CONFIRMED,
      })),
    });

    return this.reservations.findOne(reservation.id, tx);
  }
}
