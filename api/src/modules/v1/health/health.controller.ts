import { Controller, Get } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Public } from '@/common/decorators/public.decorator';
import { ErrorResponseDto } from '@/common/dto/error-response.dto';
import { HealthService } from './health.service';

@ApiTags('Health')
@Public()
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({
    summary: 'Verificar saúde da API',
    description: 'Verifica se a API está no ar e se o banco de dados responde.',
  })
  @ApiOkResponse({
    description: 'API e banco disponíveis.',
    schema: {
      example: {
        status: 'ok',
        database: 'ok',
        timestamp: '2026-12-03T18:00:00.000Z',
      },
    },
  })
  @ApiServiceUnavailableResponse({
    description: 'Banco de dados indisponível.',
    type: ErrorResponseDto,
  })
  check() {
    return this.healthService.check();
  }
}
