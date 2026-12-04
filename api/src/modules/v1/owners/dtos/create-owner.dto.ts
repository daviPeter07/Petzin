import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';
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
