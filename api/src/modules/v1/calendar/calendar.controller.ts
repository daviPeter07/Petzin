import { Controller, Get } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { SWAGGER_BEARER_AUTH } from '@/utils/constants/app.constants';
import { CalendarService } from './calendar.service';

@ApiTags('Calendário')
@ApiBearerAuth(SWAGGER_BEARER_AUTH)
@Controller('calendar')
export class CalendarController {
  constructor(private readonly calendarService: CalendarService) {}

  @Get('today')
  @ApiOperation({
    summary: 'Hoje no fuso do hotel',
    description:
      'Única fonte de "hoje" para o front: entrada no passado, indicadores do dia e filtros usam esta data.',
  })
  @ApiOkResponse({
    schema: { example: { today: '2026-12-04', timeZone: 'America/Manaus' } },
  })
  today() {
    return this.calendarService.today();
  }
}
