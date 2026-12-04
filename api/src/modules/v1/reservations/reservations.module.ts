import { Module } from '@nestjs/common';
import { ReservationsController } from './reservations.controller';
import { ReservationsService } from './reservations.service';
import { CancelReservationUseCase } from './use-cases/cancel-reservation.use-case';
import { CreateReservationUseCase } from './use-cases/create-reservation.use-case';

@Module({
  controllers: [ReservationsController],
  providers: [
    ReservationsService,
    CreateReservationUseCase,
    CancelReservationUseCase,
  ],
})
export class ReservationsModule {}
