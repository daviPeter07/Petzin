import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsUUID } from 'class-validator';
import { IsCalendarDate } from '@/common/decorators/is-calendar-date.decorator';
import { PaginationQueryDto } from '@/common/dto/pagination-query.dto';
import {
  RESERVATION_SORT_KEYS,
  RESERVATION_STAGES,
  type ReservationSortKey,
  type ReservationStage,
} from '../reservations.constants';

export class ListReservationsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    enum: RESERVATION_SORT_KEYS,
    description:
      'Sem `sort`, entrada mais recente primeiro. `search` busca por tutor, pet ou número da reserva.',
  })
  @IsOptional()
  @IsIn(RESERVATION_SORT_KEYS)
  sort?: ReservationSortKey;

  @ApiPropertyOptional({
    enum: RESERVATION_STAGES,
    description: 'CONFIRMED = ainda não começou; IN_PROGRESS = hospedado hoje.',
  })
  @IsOptional()
  @IsIn(RESERVATION_STAGES)
  status?: ReservationStage;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID('4')
  ownerId?: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID('4')
  petId?: string;

  @ApiPropertyOptional({
    example: '2026-11-04',
    description: 'Estadias que ainda estavam no hotel a partir desta data.',
  })
  @IsOptional()
  @IsCalendarDate()
  from?: string;

  @ApiPropertyOptional({
    example: '2026-12-31',
    description: 'Estadias que começam antes desta data.',
  })
  @IsOptional()
  @IsCalendarDate()
  to?: string;
}

export class ReservationsSummaryQueryDto {
  @ApiPropertyOptional({ example: '2026-11-04' })
  @IsOptional()
  @IsCalendarDate()
  from?: string;
}
