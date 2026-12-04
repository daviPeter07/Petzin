import { Body, Controller, Get, Post } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { ErrorResponseDto } from '@/common/dto/error-response.dto';
import { SWAGGER_BEARER_AUTH } from '@/utils/constants/app.constants';
import { CreateSpeciesDto } from './dtos/create-species.dto';
import { SpeciesService } from './species.service';

const SPECIES_EXAMPLE = {
  id: '…',
  name: 'Cachorro',
  canShareKennel: true,
  petsCount: 10,
};

@ApiTags('Espécies')
@ApiBearerAuth(SWAGGER_BEARER_AUTH)
@Controller('species')
export class SpeciesController {
  constructor(private readonly speciesService: SpeciesService) {}

  @Get()
  @ApiOperation({ summary: 'Espécies cadastradas, em ordem alfabética' })
  @ApiOkResponse({ schema: { example: [SPECIES_EXAMPLE] } })
  list() {
    return this.speciesService.list();
  }

  @Post()
  @ApiOperation({
    summary: 'Cadastrar espécie',
    description: 'Espécies novas não dividem canil; só cachorros dividem.',
  })
  @ApiCreatedResponse({
    schema: {
      example: {
        ...SPECIES_EXAMPLE,
        name: 'Coelho',
        canShareKennel: false,
        petsCount: 0,
      },
    },
  })
  @ApiConflictResponse({
    description: 'SPECIES_ALREADY_EXISTS',
    type: ErrorResponseDto,
  })
  create(@Body() dto: CreateSpeciesDto) {
    return this.speciesService.create(dto);
  }
}
