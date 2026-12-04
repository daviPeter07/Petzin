import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import { IsCalendarDate } from '@/common/decorators/is-calendar-date.decorator';
import { PaginationQueryDto } from '@/common/dto/pagination-query.dto';
import {
  RESERVATION_SORT_KEYS,
  RESERVATION_STATUS_FILTERS,
  type ReservationSortKey,
  type ReservationStatusFilter,
} from '../reservations.constants';

const trimToUndefined = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() || undefined : value;

export class ListReservationsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    enum: RESERVATION_SORT_KEYS,
    description:
      'Sem `sort`, entrada mais recente primeiro. `search` busca por tutor, pet ou número da reserva; `owner` e `pet` filtram só por um deles.',
  })
  @IsOptional()
  @IsIn(RESERVATION_SORT_KEYS)
  sort?: ReservationSortKey;

  @ApiPropertyOptional({
    enum: RESERVATION_STATUS_FILTERS,
    description:
      'CONFIRMED = ainda não começou; IN_PROGRESS = hospedado hoje; ACTIVE = todas menos as canceladas.',
  })
  @IsOptional()
  @IsIn(RESERVATION_STATUS_FILTERS)
  status?: ReservationStatusFilter;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID('4')
  ownerId?: string;

  @ApiPropertyOptional({ description: 'Nome do tutor (parte dele).' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  @Transform(trimToUndefined)
  owner?: string;

  @ApiPropertyOptional({ description: 'Nome de um dos pets (parte dele).' })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  @Transform(trimToUndefined)
  pet?: string;

  @ApiPropertyOptional({
    example: '2026-12-04',
    description: 'Entrada neste dia.',
  })
  @IsOptional()
  @IsCalendarDate()
  checkIn?: string;

  @ApiPropertyOptional({
    example: '2026-12-04',
    description: 'Saída neste dia.',
  })
  @IsOptional()
  @IsCalendarDate()
  checkOut?: string;

  @ApiPropertyOptional({
    example: '2026-11-05',
    description: 'Entrada a partir deste dia (inclusive).',
  })
  @IsOptional()
  @IsCalendarDate()
  checkInFrom?: string;

  @ApiPropertyOptional({
    example: '2026-12-04',
    description: 'Entrada até este dia (inclusive).',
  })
  @IsOptional()
  @IsCalendarDate()
  checkInTo?: string;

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
