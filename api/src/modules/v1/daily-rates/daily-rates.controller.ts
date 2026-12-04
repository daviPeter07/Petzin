import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';
import { ErrorResponseDto } from '@/common/dto/error-response.dto';
import { PaginationQueryDto } from '@/common/dto/pagination-query.dto';
import { SWAGGER_BEARER_AUTH } from '@/utils/constants/app.constants';
import { DailyRatesService } from './daily-rates.service';
import { CreateDailyRateDto } from './dtos/create-daily-rate.dto';

const RATE_EXAMPLE = {
  id: '…',
  amount: '75.00',
  createdAt: '2026-12-04T13:00:00.000Z',
  current: true,
};

@ApiTags('Diária')
@ApiBearerAuth(SWAGGER_BEARER_AUTH)
@Controller('daily-rates')
export class DailyRatesController {
  constructor(private readonly dailyRatesService: DailyRatesService) {}

  @Get('current')
  @ApiOperation({ summary: 'Diária atual' })
  @ApiOkResponse({ schema: { example: RATE_EXAMPLE } })
  current() {
    return this.dailyRatesService.current();
  }

  @Get()
  @ApiOperation({
    summary: 'Histórico de diárias, da mais recente para a mais antiga',
  })
  @ApiOkResponse({
    schema: {
      example: {
        data: [
          RATE_EXAMPLE,
          { ...RATE_EXAMPLE, amount: '70.00', current: false },
        ],
        meta: { currentPage: 1, lastPage: 1, perPage: 10, total: 2 },
      },
    },
  })
  history(@Query() query: PaginationQueryDto) {
    return this.dailyRatesService.history(query);
  }

  @Post()
  @ApiOperation({
    summary: 'Definir nova diária',
    description:
      'Vale para reservas novas; as já feitas mantêm a diária que copiaram.',
  })
  @ApiCreatedResponse({ schema: { example: RATE_EXAMPLE } })
  @ApiUnprocessableEntityResponse({
    description: 'DAILY_RATE_UNCHANGED ou valor zero.',
    type: ErrorResponseDto,
  })
  create(@Body() dto: CreateDailyRateDto) {
    return this.dailyRatesService.create(dto);
  }
}
