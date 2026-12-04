import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { ErrorResponseDto } from '@/common/dto/error-response.dto';
import { SWAGGER_BEARER_AUTH } from '@/utils/constants/app.constants';
import { UpdateKennelDto } from './dtos/update-kennel.dto';
import { KennelsService } from './kennels.service';

const KENNEL_EXAMPLE = {
  id: '…',
  number: 3,
  active: true,
  status: 'OCCUPIED',
  currentStay: {
    reservationId: '…',
    code: 14,
    checkIn: '2026-12-03',
    checkOut: '2026-12-06',
    owner: { id: '…', name: 'Carlos Almeida' },
    pets: [{ id: '…', name: 'Rex', species: 'DOG', photoUrl: null }],
  },
  nextStay: null,
  upcomingStays: 1,
};

@ApiTags('Canis')
@ApiBearerAuth(SWAGGER_BEARER_AUTH)
@Controller('kennels')
export class KennelsController {
  constructor(private readonly kennelsService: KennelsService) {}

  @Get()
  @ApiOperation({
    summary: 'Os 15 canis, com a ocupação de hoje e a próxima estadia',
  })
  @ApiOkResponse({ schema: { example: [KENNEL_EXAMPLE] } })
  list() {
    return this.kennelsService.list();
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Ativar ou desativar canil',
    description:
      'Canil inativo não recebe reservas. Não desativa com reserva em andamento ou futura.',
  })
  @ApiOkResponse({ schema: { example: KENNEL_EXAMPLE } })
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  @ApiConflictResponse({
    description: 'KENNEL_HAS_RESERVATIONS',
    type: ErrorResponseDto,
  })
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateKennelDto) {
    return this.kennelsService.update(id, dto);
  }
}
