import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class UpdateKennelDto {
  @ApiProperty({
    example: false,
    description: 'Desativar = reforma ou manutenção.',
  })
  @IsBoolean({ message: 'Informe se o canil fica ativo.' })
  active: boolean;
}
