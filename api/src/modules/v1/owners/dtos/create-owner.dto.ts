import { ApiProperty, ApiPropertyOptional, OmitType } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { CreatePetDto } from '../../pets/dtos/create-pet.dto';
import { onlyDigits } from '@/utils/functions/only-digits.function';
import { OWNER_LIMITS } from '../owners.constants';

export class CreateOwnerDto {
  @ApiProperty({
    example: 'Carlos Almeida',
    maxLength: OWNER_LIMITS.nameLength,
  })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'Informe o nome do tutor.' })
  @IsNotEmpty({ message: 'Informe o nome do tutor.' })
  @MaxLength(OWNER_LIMITS.nameLength, {
    message: `Use no máximo ${OWNER_LIMITS.nameLength} caracteres.`,
  })
  name: string;

  @ApiProperty({
    example: '(92) 99123-4567',
    description: 'Com DDD; é guardado só com os dígitos.',
  })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? onlyDigits(value) : value,
  )
  @IsString({ message: 'Informe o telefone com DDD.' })
  @Matches(/^\d{10,13}$/, { message: 'Informe o telefone com DDD.' })
  phone: string;
}

export const OWNER_MAX_PETS_AT_ONCE = 10;

/** A pet registered together with its new owner. */
export class OwnerPetDto extends OmitType(CreatePetDto, ['ownerId'] as const) {}

export class CreateOwnerWithPetsDto extends CreateOwnerDto {
  @ApiPropertyOptional({
    type: [OwnerPetDto],
    description: 'Pets cadastrados junto com o tutor, na mesma operação.',
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(OWNER_MAX_PETS_AT_ONCE, {
    message: `Cadastre até ${OWNER_MAX_PETS_AT_ONCE} pets de uma vez.`,
  })
  @ValidateNested({ each: true })
  @Type(() => OwnerPetDto)
  pets?: OwnerPetDto[];
}
