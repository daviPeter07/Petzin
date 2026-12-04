import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PetSpecies } from '@prisma/client';
import { Transform } from 'class-transformer';
import {
  IsEnum,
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

  @ApiProperty({ enum: PetSpecies, example: PetSpecies.DOG })
  @IsEnum(PetSpecies, { message: 'Escolha cachorro, gato ou outro.' })
  species: PetSpecies;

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
