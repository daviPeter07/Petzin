import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';
import { ErrorResponseDto } from '@/common/dto/error-response.dto';
import { SWAGGER_BEARER_AUTH } from '@/utils/constants/app.constants';
import { CreateHealthRecordDto } from './dtos/create-health-record.dto';
import { ListHealthRecordsQueryDto } from './dtos/list-health-records-query.dto';
import { HealthRecordsService } from './health-records.service';

const RECORD_EXAMPLE = {
  id: '9a1d6c0e-3a5b-4d2f-8c7e-1b2a3c4d5e6f',
  type: 'VACCINE',
  recordedOn: '2026-11-10',
  description: 'V10, reforço anual.',
  createdAt: '2026-11-10T14:00:00.000Z',
};

@ApiTags('Histórico médico')
@ApiBearerAuth(SWAGGER_BEARER_AUTH)
@Controller('pets/:petId/health-records')
export class HealthRecordsController {
  constructor(private readonly healthRecordsService: HealthRecordsService) {}

  @Get()
  @ApiOperation({
    summary: 'Histórico médico do pet',
    description:
      'Do mais recente para o mais antigo; filtro opcional por tipo.',
  })
  @ApiOkResponse({ schema: { example: [RECORD_EXAMPLE] } })
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  list(
    @Param('petId', ParseUUIDPipe) petId: string,
    @Query() query: ListHealthRecordsQueryDto,
  ) {
    return this.healthRecordsService.list(petId, query);
  }

  @Post()
  @ApiOperation({ summary: 'Registrar no histórico' })
  @ApiCreatedResponse({ schema: { example: RECORD_EXAMPLE } })
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  @ApiUnprocessableEntityResponse({
    description: 'HEALTH_RECORD_IN_FUTURE',
    type: ErrorResponseDto,
  })
  create(
    @Param('petId', ParseUUIDPipe) petId: string,
    @Body() dto: CreateHealthRecordDto,
  ) {
    return this.healthRecordsService.create(petId, dto);
  }

  @Delete(':recordId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remover registro lançado por engano' })
  @ApiNoContentResponse()
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  remove(
    @Param('petId', ParseUUIDPipe) petId: string,
    @Param('recordId', ParseUUIDPipe) recordId: string,
  ) {
    return this.healthRecordsService.remove(petId, recordId);
  }
}
