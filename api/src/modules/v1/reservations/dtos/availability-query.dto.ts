import { ApiProperty } from '@nestjs/swagger';
import { IsCalendarDate } from '@/common/decorators/is-calendar-date.decorator';

export class AvailabilityQueryDto {
  @ApiProperty({ example: '2026-12-10' })
  @IsCalendarDate()
  checkIn: string;

  @ApiProperty({ example: '2026-12-15' })
  @IsCalendarDate()
  checkOut: string;
}
