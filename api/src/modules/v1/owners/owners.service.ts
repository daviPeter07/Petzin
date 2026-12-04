import { Injectable } from '@nestjs/common';
import { ResourceNotFoundException } from '@/common/exceptions/resource-not-found.exception';
import { StateConflictException } from '@/common/exceptions/state-conflict.exception';
import { PrismaService } from '@/prisma/prisma.service';
import { SPECIES_SELECT } from '../species/species.constants';
import { StorageService } from '@/storage/storage.service';
import {
  pageArgs,
  toPaginated,
  type Paginated,
} from '@/utils/functions/paginate.function';
import { CreateOwnerWithPetsDto } from './dtos/create-owner.dto';
import { ListOwnersQueryDto } from './dtos/list-owners-query.dto';
import { UpdateOwnerDto } from './dtos/update-owner.dto';
import {
  NEW_OWNER_DAYS,
  OWNER_ERROR_CODES,
  OWNER_SELECT,
} from './owners.constants';
import { ownerOrderBy, ownerWhere, toOwnerResponse } from './owners.functions';
import type {
  OwnerDetailsResponse,
  OwnerResponse,
  OwnersSummaryResponse,
} from './types/owner-response.type';

const RESOURCE = 'Tutor';
const DAY_MS = 86_400_000;

@Injectable()
export class OwnersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  async list(query: ListOwnersQueryDto): Promise<Paginated<OwnerResponse>> {
    const where = ownerWhere(query.search, query);
    const [owners, total] = await this.prisma.$transaction([
      this.prisma.owner.findMany({
        where,
        select: OWNER_SELECT,
        orderBy: ownerOrderBy(query.sort, query.order),
        ...pageArgs(query),
      }),
      this.prisma.owner.count({ where }),
    ]);

    return toPaginated(owners.map(toOwnerResponse), total, query);
  }

  async summary(now = new Date()): Promise<OwnersSummaryResponse> {
    const [owners, pets, withoutPets, newOwners] =
      await this.prisma.$transaction([
        this.prisma.owner.count(),
        this.prisma.pet.count(),
        this.prisma.owner.count({ where: { pets: { none: {} } } }),
        this.prisma.owner.count({
          where: {
            createdAt: {
              gte: new Date(now.getTime() - NEW_OWNER_DAYS * DAY_MS),
            },
          },
        }),
      ]);

    return { owners, pets, withoutPets, newOwners };
  }

  async findOne(id: string): Promise<OwnerDetailsResponse> {
    const owner = await this.prisma.owner.findUnique({
      where: { id },
      select: {
        ...OWNER_SELECT,
        pets: {
          select: {
            id: true,
            name: true,
            species: { select: SPECIES_SELECT },
            breed: true,
            photoKey: true,
          },
          orderBy: { name: 'asc' },
        },
      },
    });
    if (!owner) throw new ResourceNotFoundException(RESOURCE, id);

    return {
      ...toOwnerResponse(owner),
      pets: owner.pets.map(({ photoKey, ...pet }) => ({
        ...pet,
        photoUrl: photoKey ? this.storage.publicUrl(photoKey) : null,
      })),
    };
  }

  /** The owner and the pets sent with it are created together, or not at all. */
  async create(dto: CreateOwnerWithPetsDto): Promise<OwnerResponse> {
    const pets = dto.pets ?? [];
    const speciesIds = [...new Set(pets.map((pet) => pet.speciesId))];
    const found = await this.prisma.species.count({
      where: { id: { in: speciesIds } },
    });
    if (found < speciesIds.length) {
      const known = await this.prisma.species.findMany({
        where: { id: { in: speciesIds } },
        select: { id: true },
      });
      const missing = speciesIds.find(
        (id) => !known.some((item) => item.id === id),
      )!;
      throw new ResourceNotFoundException('Espécie', missing);
    }

    const owner = await this.prisma.owner.create({
      data: {
        name: dto.name,
        phone: dto.phone,
        pets: {
          create: pets.map((pet) => ({
            name: pet.name,
            speciesId: pet.speciesId,
            breed: pet.breed ?? null,
          })),
        },
      },
      select: OWNER_SELECT,
    });
    return toOwnerResponse(owner);
  }

  async update(id: string, dto: UpdateOwnerDto): Promise<OwnerResponse> {
    await this.ensureExists(id);
    const owner = await this.prisma.owner.update({
      where: { id },
      data: { name: dto.name, phone: dto.phone },
      select: OWNER_SELECT,
    });
    return toOwnerResponse(owner);
  }

  async remove(id: string): Promise<void> {
    await this.ensureExists(id);

    const pets = await this.prisma.pet.count({ where: { ownerId: id } });
    if (pets > 0) {
      throw new StateConflictException(
        OWNER_ERROR_CODES.OWNER_HAS_PETS,
        'Este tutor tem pets cadastrados e não pode ser excluído.',
        { pets },
      );
    }

    // A pet created between the count and the delete is stopped by the FK (RESTRICT).
    await this.prisma.owner.delete({ where: { id } });
  }

  private async ensureExists(id: string) {
    const owner = await this.prisma.owner.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!owner) throw new ResourceNotFoundException(RESOURCE, id);
  }
}
