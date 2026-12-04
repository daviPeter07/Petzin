import { Injectable } from '@nestjs/common';
import { ReservationStatus } from '@prisma/client';
import { BusinessRuleException } from '@/common/exceptions/business-rule.exception';
import { ResourceNotFoundException } from '@/common/exceptions/resource-not-found.exception';
import { StateConflictException } from '@/common/exceptions/state-conflict.exception';
import { PrismaService } from '@/prisma/prisma.service';
import { fromDbDate, toDbDate } from '@/utils/functions/calendar-date.function';
import { RESERVATION_ERROR_CODES as CODES } from '../reservations.constants';
import { ReservationsService } from '../reservations.service';
import type { ReservationResponse } from '../types/reservation-response.type';

@Injectable()
export class CancelReservationUseCase {
  constructor(
    private readonly prisma: PrismaService,
    private readonly reservations: ReservationsService,
  ) {}

  /** Only before check-in. The reservation stays in the history; its kennel frees up. */
  async execute(id: string, now = new Date()): Promise<ReservationResponse> {
    const today = this.reservations.today(now);
    const reservation = await this.prisma.reservation.findUnique({
      where: { id },
      select: { status: true, checkIn: true },
    });
    if (!reservation) throw new ResourceNotFoundException('Reserva', id);

    if (reservation.status === ReservationStatus.CANCELLED) {
      throw new StateConflictException(
        CODES.RESERVATION_ALREADY_CANCELLED,
        'Esta reserva já foi cancelada.',
      );
    }
    if (fromDbDate(reservation.checkIn) <= today) {
      throw new BusinessRuleException(
        CODES.RESERVATION_ALREADY_STARTED,
        'A reserva só pode ser cancelada antes do dia da entrada.',
      );
    }

    // The status filter makes a second, simultaneous cancel find nothing to update.
    const { count } = await this.prisma.reservation.updateMany({
      where: {
        id,
        status: ReservationStatus.CONFIRMED,
        checkIn: { gt: toDbDate(today) },
      },
      data: { status: ReservationStatus.CANCELLED, cancelledAt: now },
    });
    if (count === 0) {
      throw new StateConflictException(
        CODES.RESERVATION_ALREADY_CANCELLED,
        'Esta reserva já foi cancelada.',
      );
    }
    return this.reservations.findOne(id);
  }
}
