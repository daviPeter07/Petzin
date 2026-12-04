import type { Prisma } from '@prisma/client';
import type { SortOrder } from '@/utils/constants/app.constants';
import type { ListPetsQueryDto } from './dtos/list-pets-query.dto';
import type { PetSortKey } from './pets.constants';
import type {
  PetResponse,
  PetsSummaryResponse,
} from './types/pet-response.type';

export function petWhere({
  search,
  speciesId,
  ownerId,
}: Pick<
  ListPetsQueryDto,
  'search' | 'speciesId' | 'ownerId'
>): Prisma.PetWhereInput {
  return {
    ...(speciesId && { speciesId }),
    ...(ownerId && { ownerId }),
    ...(search && {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { owner: { name: { contains: search, mode: 'insensitive' } } },
      ],
    }),
  };
}

export function petOrderBy(
  sort: PetSortKey | undefined,
  order: SortOrder = 'asc',
): Prisma.PetOrderByWithRelationInput[] {
  const tieBreaker = { id: 'asc' } as const;
  switch (sort) {
    case 'name':
      return [{ name: order }, tieBreaker];
    case 'owner':
      return [{ owner: { name: order } }, { name: 'asc' }, tieBreaker];
    case 'createdAt':
      return [{ createdAt: order }, tieBreaker];
    default:
      return [{ createdAt: 'desc' }, tieBreaker];
  }
}

type PetRow = Omit<PetResponse, 'createdAt' | 'photoUrl'> & {
  createdAt: Date;
  photoKey: string | null;
};

export function toPetResponse(
  { photoKey, ...pet }: PetRow,
  photoUrl: (key: string) => string,
): PetResponse {
  return {
    ...pet,
    photoUrl: photoKey ? photoUrl(photoKey) : null,
    createdAt: pet.createdAt.toISOString(),
  };
}

/** A new key per upload, so browsers never show a cached old photo. */
export function petPhotoKey(petId: string, uploadId: string) {
  return `pets/${petId}/${uploadId}.webp`;
}

export function toPetsSummary(
  groups: { speciesId: string; _count: { _all: number } }[],
  species: { id: string; name: string }[],
): PetsSummaryResponse {
  const bySpecies = groups
    .map((group) => ({
      species: species.find((item) => item.id === group.speciesId)!,
      pets: group._count._all,
    }))
    .filter((item) => item.species)
    .sort(
      (a, b) =>
        b.pets - a.pets ||
        a.species.name.localeCompare(b.species.name, 'pt-BR'),
    );

  return {
    total: bySpecies.reduce((sum, item) => sum + item.pets, 0),
    bySpecies,
  };
}
