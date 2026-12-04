import { Controller, Get, Query } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { SWAGGER_BEARER_AUTH } from '@/utils/constants/app.constants';
import { DashboardService } from './dashboard.service';
import { DashboardQueryDto } from './dtos/dashboard-query.dto';

@ApiTags('Painel')
@ApiBearerAuth(SWAGGER_BEARER_AUTH)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  @ApiOperation({
    summary: 'Indicadores do painel',
    description:
      'Receita e reservas das estadias que começaram no período (comparadas com o período anterior), entradas e saídas de hoje, receita por dia, reservas por mês, ocupação de hoje e estadias por espécie. Canceladas ficam de fora.',
  })
  @ApiOkResponse({
    schema: {
      example: {
        comparison: {
          current: { from: '2026-11-05', to: '2026-12-04' },
          previous: { from: '2026-10-06', to: '2026-11-04' },
        },
        revenue: { current: '2730.00', previous: '2100.00' },
        reservations: { current: 8, previous: 6 },
        checkInsToday: 2,
        checkOutsToday: 1,
        revenueByDay: [{ date: '2026-12-04', revenue: '350.00' }],
        reservationsByMonth: [{ month: '2026-12', reservations: 8 }],
        occupancy: { occupied: 5, free: 9, inactive: 1 },
        staysBySpecies: [
          { species: { id: '…', name: 'Cachorro' }, stays: 9 },
          { species: { id: '…', name: 'Gato' }, stays: 2 },
        ],
      },
    },
  })
  overview(@Query() query: DashboardQueryDto) {
    return this.dashboardService.overview(query);
  }
}
