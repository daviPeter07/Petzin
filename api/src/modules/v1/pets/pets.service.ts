import { randomUUID } from 'node:crypto';
import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ReservationStatus } from '@prisma/client';
import { BusinessRuleException } from '@/common/exceptions/business-rule.exception';
import { ResourceNotFoundException } from '@/common/exceptions/resource-not-found.exception';
import { StateConflictException } from '@/common/exceptions/state-conflict.exception';
import { PrismaService } from '@/prisma/prisma.service';
import { StorageService } from '@/storage/storage.service';
import {
  todayInTimeZone,
  toDbDate,
} from '@/utils/functions/calendar-date.function';
import {
  pageArgs,
  toPaginated,
  type Paginated,
} from '@/utils/functions/paginate.function';
import { CreatePetDto } from './dtos/create-pet.dto';
import { ListPetsQueryDto } from './dtos/list-pets-query.dto';
import { UpdatePetDto } from './dtos/update-pet.dto';
import { preparePetPhoto } from './pet-photo.function';
import { PET_ERROR_CODES, PET_PHOTO, PET_SELECT } from './pets.constants';
import {
  petOrderBy,
  petPhotoKey,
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
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    private readonly configService: ConfigService,
  ) {}

  private readonly toResponse = (pet: Parameters<typeof toPetResponse>[0]) =>
    toPetResponse(pet, (key) => this.storage.publicUrl(key));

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

    return toPaginated(pets.map(this.toResponse), total, query);
  }

  async summary(): Promise<PetsSummaryResponse> {
    const groups = await this.prisma.pet.groupBy({
      by: ['speciesId'],
      _count: { _all: true },
      orderBy: { speciesId: 'asc' },
    });
    const species = await this.prisma.species.findMany({
      where: { id: { in: groups.map((group) => group.speciesId) } },
      select: { id: true, name: true },
    });
    return toPetsSummary(groups, species);
  }

  async findOne(id: string): Promise<PetResponse> {
    const pet = await this.prisma.pet.findUnique({
      where: { id },
      select: PET_SELECT,
    });
    if (!pet) throw new ResourceNotFoundException(RESOURCE, id);
    return this.toResponse(pet);
  }

  async create(dto: CreatePetDto): Promise<PetResponse> {
    await this.ensureOwnerExists(dto.ownerId);
    await this.ensureSpeciesExists(dto.speciesId);
    const pet = await this.prisma.pet.create({
      data: {
        ownerId: dto.ownerId,
        name: dto.name,
        speciesId: dto.speciesId,
        breed: dto.breed ?? null,
      },
      select: PET_SELECT,
    });
    return this.toResponse(pet);
  }

  async update(id: string, dto: UpdatePetDto): Promise<PetResponse> {
    const current = await this.prisma.pet.findUnique({
      where: { id },
      select: { ownerId: true, speciesId: true },
    });
    if (!current) throw new ResourceNotFoundException(RESOURCE, id);
    if (dto.speciesId && dto.speciesId !== current.speciesId) {
      await this.ensureSpeciesKeepsStays(id, dto.speciesId);
    }
    if (dto.ownerId && dto.ownerId !== current.ownerId) {
      await this.ensureOwnerExists(dto.ownerId);
      // Past stays belong to the owner who booked them.
      await this.ensureWithoutReservations(
        id,
        'Este pet tem reservas no nome do tutor atual e não pode ser transferido.',
      );
    }

    const pet = await this.prisma.pet.update({
      where: { id },
      data: {
        ownerId: dto.ownerId,
        name: dto.name,
        speciesId: dto.speciesId,
        breed: dto.breed,
      },
      select: PET_SELECT,
    });
    return this.toResponse(pet);
  }

  async remove(id: string): Promise<void> {
    await this.ensureExists(id);
    await this.ensureWithoutReservations(
      id,
      'Este pet tem reservas no histórico e não pode ser excluído.',
    );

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

    const { photoKey } = await this.prisma.pet.delete({
      where: { id },
      select: { photoKey: true },
    });
    if (photoKey) await this.storage.remove(photoKey);
  }

  async updatePhoto(
    id: string,
    file: Express.Multer.File | undefined,
  ): Promise<PetResponse> {
    if (!file) {
      throw new BadRequestException(
        `Envie a foto no campo "${PET_PHOTO.field}".`,
      );
    }
    const previous = await this.findPhotoKey(id);
    const photo = await preparePetPhoto(file.buffer);

    const key = petPhotoKey(id, randomUUID());
    await this.storage.put(key, photo, PET_PHOTO.contentType);

    const pet = await this.prisma.pet.update({
      where: { id },
      data: { photoKey: key },
      select: PET_SELECT,
    });
    if (previous) await this.storage.remove(previous);
    return this.toResponse(pet);
  }

  async removePhoto(id: string): Promise<void> {
    const previous = await this.findPhotoKey(id);
    if (!previous) return;

    await this.prisma.pet.update({ where: { id }, data: { photoKey: null } });
    await this.storage.remove(previous);
  }

  private async findPhotoKey(id: string) {
    const pet = await this.prisma.pet.findUnique({
      where: { id },
      select: { photoKey: true },
    });
    if (!pet) throw new ResourceNotFoundException(RESOURCE, id);
    return pet.photoKey;
  }

  async ensureExists(id: string) {
    const pet = await this.prisma.pet.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!pet) throw new ResourceNotFoundException(RESOURCE, id);
  }

  private async ensureWithoutReservations(id: string, message: string) {
    const reservations = await this.prisma.reservationPet.count({
      where: { petId: id },
    });
    if (reservations > 0) {
      throw new StateConflictException(
        PET_ERROR_CODES.PET_HAS_RESERVATIONS,
        message,
        { reservations },
      );
    }
  }

  private async ensureSpeciesExists(speciesId: string) {
    const species = await this.prisma.species.findUnique({
      where: { id: speciesId },
      select: { id: true },
    });
    if (!species) throw new ResourceNotFoundException('Espécie', speciesId);
  }

  /**
   * A pet that shares a kennel in a stay that hasn't ended can't become a species that doesn't share.
   * Stays already over don't block, so a wrong species can still be corrected.
   */
  private async ensureSpeciesKeepsStays(petId: string, speciesId: string) {
    const species = await this.prisma.species.findUnique({
      where: { id: speciesId },
      select: { canShareKennel: true },
    });
    if (!species) throw new ResourceNotFoundException('Espécie', speciesId);
    if (species.canShareKennel) return;

    const today = todayInTimeZone(
      this.configService.getOrThrow<string>('hotelTimeZone'),
    );
    const sharedStays = await this.prisma.reservationPet.count({
      where: {
        petId,
        status: ReservationStatus.CONFIRMED,
        checkOut: { gt: toDbDate(today) },
        reservation: { pets: { some: { petId: { not: petId } } } },
      },
    });
    if (sharedStays > 0) {
      throw new BusinessRuleException(
        PET_ERROR_CODES.PET_SHARES_KENNEL,
        'Este pet divide canil em uma reserva que ainda não terminou. Só cachorros dividem canil: cancele ou ajuste a reserva antes de trocar a espécie.',
        { sharedStays },
      );
    }
  }

  private async ensureOwnerExists(ownerId: string) {
    const owner = await this.prisma.owner.findUnique({
      where: { id: ownerId },
      select: { id: true },
    });
    if (!owner) throw new ResourceNotFoundException('Tutor', ownerId);
  }
}
