import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';
import { ErrorResponseDto } from '@/common/dto/error-response.dto';
import { SWAGGER_BEARER_AUTH } from '@/utils/constants/app.constants';
import { AvailabilityQueryDto } from './dtos/availability-query.dto';
import { CreateReservationDto } from './dtos/create-reservation.dto';
import {
  ListReservationsQueryDto,
  ReservationsSummaryQueryDto,
} from './dtos/list-reservations-query.dto';
import { ReservationsService } from './reservations.service';
import { CancelReservationUseCase } from './use-cases/cancel-reservation.use-case';
import { CreateReservationUseCase } from './use-cases/create-reservation.use-case';

const RESERVATION_EXAMPLE = {
  id: '…',
  code: 14,
  status: 'CONFIRMED',
  canCancel: true,
  checkIn: '2026-12-10',
  checkOut: '2026-12-15',
  nights: 5,
  dailyRate: '70.00',
  total: '350.00',
  kennel: { id: '…', number: 1 },
  owner: { id: '…', name: 'Carlos Almeida', phone: '11999999999' },
  pets: [
    { id: '…', name: 'Rex', species: 'DOG', breed: 'Labrador', photoUrl: null },
  ],
  createdAt: '2026-12-04T13:00:00.000Z',
  cancelledAt: null,
};

@ApiTags('Reservas')
@ApiBearerAuth(SWAGGER_BEARER_AUTH)
@Controller()
export class ReservationsController {
  constructor(
    private readonly reservationsService: ReservationsService,
    private readonly createReservation: CreateReservationUseCase,
    private readonly cancelReservation: CancelReservationUseCase,
  ) {}

  @Get('availability')
  @ApiOperation({
    summary: 'Disponibilidade e valor de um período',
    description: 'Canis livres, diárias e total, antes de confirmar a reserva.',
  })
  @ApiOkResponse({
    schema: {
      example: {
        checkIn: '2026-12-10',
        checkOut: '2026-12-15',
        nights: 5,
        dailyRate: '70.00',
        total: '350.00',
        freeKennels: 12,
        available: true,
      },
    },
  })
  @ApiUnprocessableEntityResponse({ type: ErrorResponseDto })
  availability(@Query() query: AvailabilityQueryDto) {
    return this.reservationsService.availability(query);
  }

  @Get('reservations')
  @ApiOperation({ summary: 'Listar reservas' })
  @ApiOkResponse({
    schema: {
      example: {
        data: [RESERVATION_EXAMPLE],
        meta: { currentPage: 1, lastPage: 1, perPage: 10, total: 1 },
      },
    },
  })
  list(@Query() query: ListReservationsQueryDto) {
    return this.reservationsService.list(query);
  }

  @Get('reservations/summary')
  @ApiOperation({ summary: 'Indicadores das reservas' })
  @ApiOkResponse({
    schema: {
      example: {
        reservations: 8,
        revenue: '2730.00',
        hostedPets: 5,
        checkInsToday: 1,
        checkOutsToday: 0,
      },
    },
  })
  summary(@Query() query: ReservationsSummaryQueryDto) {
    return this.reservationsService.summary(query);
  }

  @Get('reservations/:id')
  @ApiOperation({ summary: 'Detalhe da reserva' })
  @ApiOkResponse({ schema: { example: RESERVATION_EXAMPLE } })
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.reservationsService.findOne(id);
  }

  @Post('reservations')
  @ApiOperation({
    summary: 'Criar reserva',
    description:
      'O canil é escolhido sozinho: o livre de menor número no período.',
  })
  @ApiCreatedResponse({ schema: { example: RESERVATION_EXAMPLE } })
  @ApiNotFoundResponse({
    description: 'Tutor ou pet inexistente.',
    type: ErrorResponseDto,
  })
  @ApiUnprocessableEntityResponse({
    description:
      'Período inválido, pets de outro tutor ou gato dividindo canil.',
    type: ErrorResponseDto,
  })
  @ApiConflictResponse({
    description: 'PET_ALREADY_BOOKED, HOTEL_FULL ou SCHEDULE_BUSY.',
    type: ErrorResponseDto,
  })
  create(@Body() dto: CreateReservationDto) {
    return this.createReservation.execute(dto);
  }

  @Patch('reservations/:id/cancel')
  @ApiOperation({ summary: 'Cancelar reserva (só antes da entrada)' })
  @ApiOkResponse({
    schema: {
      example: {
        ...RESERVATION_EXAMPLE,
        status: 'CANCELLED',
        canCancel: false,
      },
    },
  })
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  @ApiConflictResponse({
    description: 'RESERVATION_ALREADY_CANCELLED',
    type: ErrorResponseDto,
  })
  @ApiUnprocessableEntityResponse({
    description: 'RESERVATION_ALREADY_STARTED',
    type: ErrorResponseDto,
  })
  cancel(@Param('id', ParseUUIDPipe) id: string) {
    return this.cancelReservation.execute(id);
  }
}
