import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsString, Matches } from 'class-validator';

export class CreateDailyRateDto {
  @ApiProperty({
    example: '75.00',
    description:
      'Decimal em string, com até 2 casas; nunca número, para não virar ponto flutuante.',
  })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'Informe a diária como texto decimal, ex.: "75.00".' })
  @Matches(/^\d{1,8}(\.\d{1,2})?$/, {
    message: 'Informe a diária com até 2 casas decimais, ex.: "75.00".',
  })
  amount: string;
}
