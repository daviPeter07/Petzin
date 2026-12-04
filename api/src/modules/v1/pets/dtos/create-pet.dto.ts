import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { PET_LIMITS } from '../pets.constants';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreatePetDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID('4', { message: 'Escolha um tutor da lista.' })
  ownerId: string;

  @ApiProperty({ example: 'Rex', maxLength: PET_LIMITS.nameLength })
  @Transform(trim)
  @IsString({ message: 'Informe o nome do pet.' })
  @IsNotEmpty({ message: 'Informe o nome do pet.' })
  @MaxLength(PET_LIMITS.nameLength, {
    message: `Use no máximo ${PET_LIMITS.nameLength} caracteres.`,
  })
  name: string;

  @ApiProperty({
    format: 'uuid',
    description: 'Uma das espécies de `GET /species`.',
  })
  @IsUUID('4', { message: 'Escolha a espécie da lista.' })
  speciesId: string;

  @ApiPropertyOptional({
    example: 'Labrador',
    nullable: true,
    maxLength: PET_LIMITS.breedLength,
  })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || null : value,
  )
  @IsString()
  @MaxLength(PET_LIMITS.breedLength, {
    message: `Use no máximo ${PET_LIMITS.breedLength} caracteres.`,
  })
  breed?: string | null;
}
