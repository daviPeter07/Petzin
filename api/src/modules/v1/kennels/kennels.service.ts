import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ReservationStatus } from '@prisma/client';
import { ResourceNotFoundException } from '@/common/exceptions/resource-not-found.exception';
import { StateConflictException } from '@/common/exceptions/state-conflict.exception';
import { PrismaService } from '@/prisma/prisma.service';
import { SPECIES_SELECT } from '../species/species.constants';
import { ERROR_CODES } from '@/utils/constants/error-codes.constants';
import { StorageService } from '@/storage/storage.service';
import {
  fromDbDate,
  toDbDate,
  todayInTimeZone,
} from '@/utils/functions/calendar-date.function';
import {
  getPostgresErrorCode,
  POSTGRES_ERROR,
} from '@/utils/helpers/prisma-error.helper';
import {
  SCHEDULE_LOCK_KEY,
  SCHEDULE_LOCK_TIMEOUT,
} from '../reservations/reservations.constants';
import { UpdateKennelDto } from './dtos/update-kennel.dto';
import { KENNEL_ERROR_CODES } from './kennels.constants';
import { kennelStatus, splitStays } from './kennels.functions';
import type { KennelResponse, KennelStay } from './types/kennel-response.type';

@Injectable()
export class KennelsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    private readonly configService: ConfigService,
  ) {}

  private today(now = new Date()) {
    return todayInTimeZone(
      this.configService.getOrThrow<string>('hotelTimeZone'),
      now,
    );
  }

  /** The 15 kennels with today's occupancy and what comes next. */
  async list(now = new Date()): Promise<KennelResponse[]> {
    const today = this.today(now);
    const kennels = await this.prisma.kennel.findMany({
      orderBy: { number: 'asc' },
      select: {
        id: true,
        number: true,
        active: true,
        reservations: {
          where: {
            status: ReservationStatus.CONFIRMED,
            checkOut: { gt: toDbDate(today) },
          },
          orderBy: { checkIn: 'asc' },
          select: {
            id: true,
            code: true,
            checkIn: true,
            checkOut: true,
            owner: { select: { id: true, name: true } },
            pets: {
              orderBy: { slot: 'asc' },
              select: {
                pet: {
                  select: {
                    id: true,
                    name: true,
                    species: { select: SPECIES_SELECT },
                    photoKey: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    return kennels.map(({ reservations, ...kennel }) => {
      const stays: KennelStay[] = reservations.map((stay) => ({
        reservationId: stay.id,
        code: stay.code,
        checkIn: fromDbDate(stay.checkIn),
        checkOut: fromDbDate(stay.checkOut),
        owner: stay.owner,
        pets: stay.pets.map(({ pet: { photoKey, ...pet } }) => ({
          ...pet,
          photoUrl: photoKey ? this.storage.publicUrl(photoKey) : null,
        })),
      }));
      const { current, next } = splitStays(stays, today);
      return {
        ...kennel,
        status: kennelStatus(kennel.active, current !== null),
        currentStay: current,
        nextStay: next,
        upcomingStays: stays.length,
      };
    });
  }

  /**
   * Deactivating a kennel with a stay in progress or ahead would leave confirmed guests without a place.
   * It takes the schedule lock, so no reservation lands on the kennel while it is being switched off.
   */
  async update(
    id: string,
    { active }: UpdateKennelDto,
    now = new Date(),
  ): Promise<KennelResponse> {
    const today = this.today(now);
    try {
      await this.prisma.$transaction(async (tx) => {
        await tx.$executeRawUnsafe(
          `SET LOCAL lock_timeout = '${SCHEDULE_LOCK_TIMEOUT}'`,
        );
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(${SCHEDULE_LOCK_KEY}::bigint)`;

        const kennel = await tx.kennel.findUnique({
          where: { id },
          select: { number: true },
        });
        if (!kennel) throw new ResourceNotFoundException('Canil', id);

        if (!active) {
          const blocking = await tx.reservation.count({
            where: {
              kennelId: id,
              status: ReservationStatus.CONFIRMED,
              checkOut: { gt: toDbDate(today) },
            },
          });
          if (blocking > 0) {
            throw new StateConflictException(
              KENNEL_ERROR_CODES.KENNEL_HAS_RESERVATIONS,
              `O canil ${kennel.number} tem ${blocking === 1 ? 'uma reserva' : `${blocking} reservas`} em andamento ou por vir. Cancele ou espere a saída antes de desativar.`,
              { reservations: blocking },
            );
          }
        }

        await tx.kennel.update({ where: { id }, data: { active } });
      });
    } catch (error) {
      if (getPostgresErrorCode(error) === POSTGRES_ERROR.LOCK_NOT_AVAILABLE) {
        throw new StateConflictException(
          ERROR_CODES.SCHEDULE_BUSY,
          'A agenda está ocupada com outra reserva. Tente de novo em instantes.',
        );
      }
      throw error;
    }

    const kennels = await this.list(now);
    return kennels.find((kennel) => kennel.id === id)!;
  }
}
