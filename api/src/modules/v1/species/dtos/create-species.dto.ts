import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { SPECIES_LIMITS } from '../species.constants';

export class CreateSpeciesDto {
  @ApiProperty({ example: 'Coelho', maxLength: SPECIES_LIMITS.nameLength })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : value,
  )
  @IsString({ message: 'Informe o nome da espécie.' })
  @IsNotEmpty({ message: 'Informe o nome da espécie.' })
  @MaxLength(SPECIES_LIMITS.nameLength, {
    message: `Use no máximo ${SPECIES_LIMITS.nameLength} caracteres.`,
  })
  name: string;
}
