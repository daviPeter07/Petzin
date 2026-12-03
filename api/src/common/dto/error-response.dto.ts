import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class FieldErrorDto {
  @ApiProperty({ example: 'checkIn' })
  field: string;

  @ApiProperty({ example: ['checkIn deve ser uma data no formato AAAA-MM-DD'] })
  messages: string[];
}

export class ErrorResponseDto {
  @ApiProperty({ example: 404 })
  statusCode: number;

  @ApiProperty({
    example: 'RESOURCE_NOT_FOUND',
    description: 'Código estável do erro',
  })
  code: string;

  @ApiProperty({ example: 'Pet com id 42 não foi encontrado.' })
  message: string;

  @ApiPropertyOptional({
    type: Object,
    example: { resource: 'Pet', id: 42 },
  })
  details?: Record<string, unknown>;

  @ApiPropertyOptional({
    type: [FieldErrorDto],
    description: 'Presente em erros de validação',
  })
  errors?: FieldErrorDto[];

  @ApiProperty({ example: '/api/v1/pets/42' })
  path: string;

  @ApiProperty({ example: '2026-12-03T18:00:00.000Z' })
  timestamp: string;
}
