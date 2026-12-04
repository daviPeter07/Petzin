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
  Put,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiConsumes,
  ApiPayloadTooLargeResponse,
  ApiUnprocessableEntityResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { ErrorResponseDto } from '@/common/dto/error-response.dto';
import { SWAGGER_BEARER_AUTH } from '@/utils/constants/app.constants';
import { CreatePetDto } from './dtos/create-pet.dto';
import { ListPetsQueryDto } from './dtos/list-pets-query.dto';
import { UpdatePetDto } from './dtos/update-pet.dto';
import { PET_PHOTO } from './pets.constants';
import { PetsService } from './pets.service';

const PET_EXAMPLE = {
  id: '0b0f3b4e-2f7d-4d9e-8f9c-0a6a7f5c2d11',
  name: 'Rex',
  species: { id: '…', name: 'Cachorro', canShareKennel: true },
  breed: 'Labrador',
  photoUrl: 'http://localhost:9000/petzin/pets/0b0f3b4e/4c1d.webp',
  owner: { id: '…', name: 'Carlos Almeida', phone: '92991234567' },
  createdAt: '2026-12-04T13:00:00.000Z',
};

@ApiTags('Pets')
@ApiBearerAuth(SWAGGER_BEARER_AUTH)
@Controller('pets')
export class PetsController {
  constructor(private readonly petsService: PetsService) {}

  @Get()
  @ApiOperation({
    summary: 'Listar pets',
    description:
      'Busca pelo nome do pet ou do tutor; filtros por espécie e tutor.',
  })
  @ApiOkResponse({
    schema: {
      example: {
        data: [PET_EXAMPLE],
        meta: { currentPage: 1, lastPage: 1, perPage: 10, total: 1 },
      },
    },
  })
  list(@Query() query: ListPetsQueryDto) {
    return this.petsService.list(query);
  }

  @Get('summary')
  @ApiOperation({ summary: 'Indicadores dos pets, por espécie' })
  @ApiOkResponse({
    schema: {
      example: {
        total: 16,
        bySpecies: [
          { species: { id: '…', name: 'Cachorro' }, pets: 10 },
          { species: { id: '…', name: 'Gato' }, pets: 4 },
        ],
      },
    },
  })
  summary() {
    return this.petsService.summary();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Pet com tutor' })
  @ApiOkResponse({ schema: { example: PET_EXAMPLE } })
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.petsService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Cadastrar pet' })
  @ApiCreatedResponse({ schema: { example: PET_EXAMPLE } })
  @ApiNotFoundResponse({
    description: 'Tutor não encontrado.',
    type: ErrorResponseDto,
  })
  create(@Body() dto: CreatePetDto) {
    return this.petsService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualizar pet' })
  @ApiOkResponse({ schema: { example: PET_EXAMPLE } })
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdatePetDto) {
    return this.petsService.update(id, dto);
  }

  @Put(':id/photo')
  @UseInterceptors(
    FileInterceptor(PET_PHOTO.field, {
      limits: { fileSize: PET_PHOTO.maxBytes, files: 1 },
    }),
  )
  @ApiOperation({
    summary: 'Enviar ou trocar a foto do pet',
    description:
      'JPG, PNG ou WebP de até 5 MB. A foto é cortada no centro, reduzida para 800×800 e salva em WebP.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: [PET_PHOTO.field],
      properties: { [PET_PHOTO.field]: { type: 'string', format: 'binary' } },
    },
  })
  @ApiOkResponse({ schema: { example: PET_EXAMPLE } })
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  @ApiPayloadTooLargeResponse({ type: ErrorResponseDto })
  @ApiUnprocessableEntityResponse({
    description: 'PET_PHOTO_UNSUPPORTED',
    type: ErrorResponseDto,
  })
  updatePhoto(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile() file: Express.Multer.File | undefined,
  ) {
    return this.petsService.updatePhoto(id, file);
  }

  @Delete(':id/photo')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remover a foto do pet' })
  @ApiNoContentResponse()
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  removePhoto(@Param('id', ParseUUIDPipe) id: string) {
    return this.petsService.removePhoto(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Excluir pet sem histórico' })
  @ApiNoContentResponse()
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  @ApiConflictResponse({
    description: 'PET_HAS_HEALTH_RECORDS',
    type: ErrorResponseDto,
  })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.petsService.remove(id);
  }
}
