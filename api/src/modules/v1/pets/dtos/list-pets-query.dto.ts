import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsUUID } from 'class-validator';
import { PaginationQueryDto } from '@/common/dto/pagination-query.dto';
import { PET_SORT_KEYS, type PetSortKey } from '../pets.constants';

export class ListPetsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    enum: PET_SORT_KEYS,
    description:
      'Sem `sort`, os mais recentes primeiro. `search` busca pelo nome do pet ou do tutor.',
  })
  @IsOptional()
  @IsIn(PET_SORT_KEYS)
  sort?: PetSortKey;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID('4')
  speciesId?: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID('4')
  ownerId?: string;
}
