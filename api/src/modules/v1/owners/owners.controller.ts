import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { ErrorResponseDto } from '@/common/dto/error-response.dto';
import { SWAGGER_BEARER_AUTH } from '@/utils/constants/app.constants';
import { CreateOwnerWithPetsDto } from './dtos/create-owner.dto';
import { ListOwnersQueryDto } from './dtos/list-owners-query.dto';
import { UpdateOwnerDto } from './dtos/update-owner.dto';
import { OwnersService } from './owners.service';

const OWNER_EXAMPLE = {
  id: '6f1c3c1e-7a51-4c2e-9f0b-2f4f4f3f8a10',
  name: 'Carlos Almeida',
  phone: '92991234567',
  petsCount: 2,
  createdAt: '2026-12-04T13:00:00.000Z',
};

@ApiTags('Tutores')
@ApiBearerAuth(SWAGGER_BEARER_AUTH)
@Controller('owners')
export class OwnersController {
  constructor(private readonly ownersService: OwnersService) {}

  @Get()
  @ApiOperation({
    summary: 'Listar tutores',
    description: 'Busca por nome ou telefone.',
  })
  @ApiOkResponse({
    schema: {
      example: {
        data: [OWNER_EXAMPLE],
        meta: { currentPage: 1, lastPage: 1, perPage: 10, total: 1 },
      },
    },
  })
  list(@Query() query: ListOwnersQueryDto) {
    return this.ownersService.list(query);
  }

  @Get('summary')
  @ApiOperation({ summary: 'Indicadores dos tutores' })
  @ApiOkResponse({
    schema: { example: { owners: 12, pets: 16, withoutPets: 1, newOwners: 2 } },
  })
  summary() {
    return this.ownersService.summary();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Tutor com seus pets' })
  @ApiOkResponse({
    schema: {
      example: {
        ...OWNER_EXAMPLE,
        pets: [{ id: '…', name: 'Rex', species: 'DOG', breed: 'Labrador' }],
      },
    },
  })
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.ownersService.findOne(id);
  }

  @Post()
  @ApiOperation({
    summary: 'Cadastrar tutor',
    description:
      'Pode trazer os pets em `pets`: tutor e pets são criados juntos.',
  })
  @ApiCreatedResponse({
    schema: { example: { ...OWNER_EXAMPLE, petsCount: 0 } },
  })
  create(@Body() dto: CreateOwnerWithPetsDto) {
    return this.ownersService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Atualizar tutor',
    description: 'Ex.: o novo telefone do Carlos.',
  })
  @ApiOkResponse({ schema: { example: OWNER_EXAMPLE } })
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateOwnerDto) {
    return this.ownersService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Excluir tutor sem pets' })
  @ApiNoContentResponse()
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  @ApiConflictResponse({
    description: 'OWNER_HAS_PETS',
    type: ErrorResponseDto,
  })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.ownersService.remove(id);
  }
}
