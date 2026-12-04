import { ApiPropertyOptional } from '@nestjs/swagger';
import { HealthRecordType } from '@prisma/client';
import { IsEnum, IsOptional } from 'class-validator';

export class ListHealthRecordsQueryDto {
  @ApiPropertyOptional({ enum: HealthRecordType })
  @IsOptional()
  @IsEnum(HealthRecordType)
  type?: HealthRecordType;
}
