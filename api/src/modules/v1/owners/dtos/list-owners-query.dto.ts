import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '@/common/dto/pagination-query.dto';
import {
  OWNER_RECENT_DAYS,
  OWNER_SORT_KEYS,
  type OwnerSortKey,
} from '../owners.constants';

export class ListOwnersQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    enum: OWNER_SORT_KEYS,
    description:
      'Sem `sort`, os mais recentes primeiro. `search` busca por nome ou telefone.',
  })
  @IsOptional()
  @IsIn(OWNER_SORT_KEYS)
  sort?: OwnerSortKey;

  @ApiPropertyOptional({
    enum: ['true', 'false'],
    description: 'Só quem tem (ou não tem) pets.',
  })
  @IsOptional()
  @IsIn(['true', 'false'])
  hasPets?: 'true' | 'false';

  @ApiPropertyOptional({
    enum: OWNER_RECENT_DAYS,
    description: 'Cadastrados nos últimos N dias.',
  })
  @IsOptional()
  @IsIn(OWNER_RECENT_DAYS)
  createdWithin?: (typeof OWNER_RECENT_DAYS)[number];
}
