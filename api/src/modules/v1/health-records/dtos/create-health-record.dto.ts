import { ApiProperty } from '@nestjs/swagger';
import { HealthRecordType } from '@prisma/client';
import { Transform } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { IsCalendarDate } from '@/common/decorators/is-calendar-date.decorator';
import { HEALTH_RECORD_LIMITS } from '../health-records.constants';

export class CreateHealthRecordDto {
  @ApiProperty({ enum: HealthRecordType, example: HealthRecordType.VACCINE })
  @IsEnum(HealthRecordType, { message: 'Escolha o tipo do registro.' })
  type: HealthRecordType;

  @ApiProperty({
    example: '2026-11-10',
    description: 'AAAA-MM-DD, hoje ou antes.',
  })
  @IsCalendarDate()
  recordedOn: string;

  @ApiProperty({
    example: 'V10, reforço anual.',
    maxLength: HEALTH_RECORD_LIMITS.descriptionLength,
  })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'Descreva o registro.' })
  @IsNotEmpty({ message: 'Descreva o registro.' })
  @MaxLength(HEALTH_RECORD_LIMITS.descriptionLength, {
    message: `Use no máximo ${HEALTH_RECORD_LIMITS.descriptionLength} caracteres.`,
  })
  description: string;
}
