import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsUUID,
} from 'class-validator';
import { IsCalendarDate } from '@/common/decorators/is-calendar-date.decorator';
import { RESERVATION_LIMITS } from '../reservations.constants';

export class CreateReservationDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID('4', { message: 'Escolha um tutor da lista.' })
  ownerId: string;

  @ApiProperty({
    type: [String],
    format: 'uuid',
    minItems: 1,
    maxItems: RESERVATION_LIMITS.maxPets,
    description: '1 ou 2 pets do tutor; 2 só se forem cachorros.',
  })
  @IsArray({ message: 'Escolha os pets da reserva.' })
  @ArrayMinSize(1, { message: 'Escolha pelo menos um pet.' })
  @ArrayMaxSize(RESERVATION_LIMITS.maxPets, {
    message: 'Um canil recebe no máximo 2 pets.',
  })
  @ArrayUnique({ message: 'O mesmo pet foi escolhido duas vezes.' })
  @IsUUID('4', { each: true, message: 'Escolha pets da lista.' })
  petIds: string[];

  @ApiProperty({ example: '2026-12-10' })
  @IsCalendarDate()
  checkIn: string;

  @ApiProperty({
    example: '2026-12-15',
    description: 'O dia da saída não é cobrado.',
  })
  @IsCalendarDate()
  checkOut: string;
}
