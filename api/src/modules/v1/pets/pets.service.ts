import { Injectable } from '@nestjs/common';
import { ResourceNotFoundException } from '@/common/exceptions/resource-not-found.exception';
import { StateConflictException } from '@/common/exceptions/state-conflict.exception';
import { PrismaService } from '@/prisma/prisma.service';
import {
  pageArgs,
  toPaginated,
  type Paginated,
} from '@/utils/functions/paginate.function';
import { CreatePetDto } from './dtos/create-pet.dto';
import { ListPetsQueryDto } from './dtos/list-pets-query.dto';
import { UpdatePetDto } from './dtos/update-pet.dto';
import { PET_ERROR_CODES, PET_SELECT } from './pets.constants';
import {
  petOrderBy,
  petWhere,
  toPetResponse,
  toPetsSummary,
} from './pets.functions';
import type {
  PetResponse,
  PetsSummaryResponse,
} from './types/pet-response.type';

const RESOURCE = 'Pet';

@Injectable()
export class PetsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: ListPetsQueryDto): Promise<Paginated<PetResponse>> {
    const where = petWhere(query);
    const [pets, total] = await this.prisma.$transaction([
      this.prisma.pet.findMany({
        where,
        select: PET_SELECT,
        orderBy: petOrderBy(query.sort, query.order),
        ...pageArgs(query),
      }),
      this.prisma.pet.count({ where }),
    ]);

    return toPaginated(pets.map(toPetResponse), total, query);
  }

  async summary(): Promise<PetsSummaryResponse> {
    const groups = await this.prisma.pet.groupBy({
      by: ['species'],
      _count: { _all: true },
      orderBy: { species: 'asc' },
    });
    return toPetsSummary(groups);
  }

  async findOne(id: string): Promise<PetResponse> {
    const pet = await this.prisma.pet.findUnique({
      where: { id },
      select: PET_SELECT,
    });
    if (!pet) throw new ResourceNotFoundException(RESOURCE, id);
    return toPetResponse(pet);
  }

  async create(dto: CreatePetDto): Promise<PetResponse> {
    await this.ensureOwnerExists(dto.ownerId);
    const pet = await this.prisma.pet.create({
      data: {
        ownerId: dto.ownerId,
        name: dto.name,
        species: dto.species,
        breed: dto.breed ?? null,
      },
      select: PET_SELECT,
    });
    return toPetResponse(pet);
  }

  async update(id: string, dto: UpdatePetDto): Promise<PetResponse> {
    await this.ensureExists(id);
    if (dto.ownerId) await this.ensureOwnerExists(dto.ownerId);

    const pet = await this.prisma.pet.update({
      where: { id },
      data: {
        ownerId: dto.ownerId,
        name: dto.name,
        species: dto.species,
        breed: dto.breed,
      },
      select: PET_SELECT,
    });
    return toPetResponse(pet);
  }

  async remove(id: string): Promise<void> {
    await this.ensureExists(id);

    const healthRecords = await this.prisma.healthRecord.count({
      where: { petId: id },
    });
    if (healthRecords > 0) {
      throw new StateConflictException(
        PET_ERROR_CODES.PET_HAS_HEALTH_RECORDS,
        'Este pet tem histórico médico e não pode ser excluído.',
        { healthRecords },
      );
    }

    await this.prisma.pet.delete({ where: { id } });
  }

  async ensureExists(id: string) {
    const pet = await this.prisma.pet.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!pet) throw new ResourceNotFoundException(RESOURCE, id);
  }

  private async ensureOwnerExists(ownerId: string) {
    const owner = await this.prisma.owner.findUnique({
      where: { id: ownerId },
      select: { id: true },
    });
    if (!owner) throw new ResourceNotFoundException('Tutor', ownerId);
  }
}
