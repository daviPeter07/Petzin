import { Injectable } from '@nestjs/common';
import { StateConflictException } from '@/common/exceptions/state-conflict.exception';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateSpeciesDto } from './dtos/create-species.dto';
import { SPECIES_ERROR_CODES, SPECIES_SELECT } from './species.constants';
import type { SpeciesResponse } from './types/species-response.type';

@Injectable()
export class SpeciesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(): Promise<SpeciesResponse[]> {
    const species = await this.prisma.species.findMany({
      select: { ...SPECIES_SELECT, _count: { select: { pets: true } } },
      orderBy: { name: 'asc' },
    });
    return species.map(({ _count, ...item }) => ({
      ...item,
      petsCount: _count.pets,
    }));
  }

  /** New species never share a kennel: that rule stays with dogs. */
  async create({ name }: CreateSpeciesDto): Promise<SpeciesResponse> {
    const existing = await this.prisma.species.findFirst({
      where: { name: { equals: name, mode: 'insensitive' } },
      select: { name: true },
    });
    if (existing) {
      throw new StateConflictException(
        SPECIES_ERROR_CODES.SPECIES_ALREADY_EXISTS,
        `A espécie ${existing.name} já está cadastrada.`,
      );
    }

    const species = await this.prisma.species.create({
      data: { name },
      select: SPECIES_SELECT,
    });
    return { ...species, petsCount: 0 };
  }
}
