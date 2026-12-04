import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';
import {
  DASHBOARD_PERIODS,
  DEFAULT_DASHBOARD_PERIOD,
  type DashboardPeriod,
} from '../dashboard.constants';

export class DashboardQueryDto {
  @ApiPropertyOptional({
    enum: DASHBOARD_PERIODS,
    default: DEFAULT_DASHBOARD_PERIOD,
    description: 'Últimos 7, 30 ou 90 dias, contando hoje.',
  })
  @IsOptional()
  @IsIn(DASHBOARD_PERIODS, { message: 'Escolha 7, 30 ou 90 dias.' })
  period: DashboardPeriod = DEFAULT_DASHBOARD_PERIOD;
}
