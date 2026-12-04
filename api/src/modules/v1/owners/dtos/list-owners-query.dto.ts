import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '@/common/dto/pagination-query.dto';
import { OWNER_SORT_KEYS, type OwnerSortKey } from '../owners.constants';

export class ListOwnersQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    enum: OWNER_SORT_KEYS,
    description:
      'Sem `sort`, os mais recentes primeiro. `search` busca por nome ou telefone.',
  })
  @IsOptional()
  @IsIn(OWNER_SORT_KEYS)
  sort?: OwnerSortKey;
}
