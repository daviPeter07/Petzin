import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BusinessRuleException } from '@/common/exceptions/business-rule.exception';
import { ResourceNotFoundException } from '@/common/exceptions/resource-not-found.exception';
import { PrismaService } from '@/prisma/prisma.service';
import {
  fromDbDate,
  toDbDate,
  todayInTimeZone,
} from '@/utils/functions/calendar-date.function';
import { PetsService } from '../pets/pets.service';
import { CreateHealthRecordDto } from './dtos/create-health-record.dto';
import { ListHealthRecordsQueryDto } from './dtos/list-health-records-query.dto';
import {
  HEALTH_RECORD_ERROR_CODES,
  HEALTH_RECORD_SELECT,
} from './health-records.constants';
import type { HealthRecordResponse } from './types/health-record-response.type';

type HealthRecordRow = Omit<
  HealthRecordResponse,
  'recordedOn' | 'createdAt'
> & {
  recordedOn: Date;
  createdAt: Date;
};

function toResponse(record: HealthRecordRow): HealthRecordResponse {
  return {
    ...record,
    recordedOn: fromDbDate(record.recordedOn),
    createdAt: record.createdAt.toISOString(),
  };
}

@Injectable()
export class HealthRecordsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly petsService: PetsService,
    private readonly configService: ConfigService,
  ) {}

  async list(
    petId: string,
    query: ListHealthRecordsQueryDto,
  ): Promise<HealthRecordResponse[]> {
    await this.petsService.ensureExists(petId);
    const records = await this.prisma.healthRecord.findMany({
      where: { petId, ...(query.type && { type: query.type }) },
      select: HEALTH_RECORD_SELECT,
      orderBy: [{ recordedOn: 'desc' }, { createdAt: 'desc' }],
    });
    return records.map(toResponse);
  }

  async create(
    petId: string,
    dto: CreateHealthRecordDto,
    now = new Date(),
  ): Promise<HealthRecordResponse> {
    await this.petsService.ensureExists(petId);

    const today = todayInTimeZone(
      this.configService.getOrThrow<string>('hotelTimeZone'),
      now,
    );
    if (dto.recordedOn > today) {
      throw new BusinessRuleException(
        HEALTH_RECORD_ERROR_CODES.HEALTH_RECORD_IN_FUTURE,
        'O histórico registra o que já aconteceu: use a data de hoje ou anterior.',
        { recordedOn: dto.recordedOn, today },
      );
    }

    const record = await this.prisma.healthRecord.create({
      data: {
        petId,
        type: dto.type,
        recordedOn: toDbDate(dto.recordedOn),
        description: dto.description,
      },
      select: HEALTH_RECORD_SELECT,
    });
    return toResponse(record);
  }

  async remove(petId: string, recordId: string): Promise<void> {
    const { count } = await this.prisma.healthRecord.deleteMany({
      where: { id: recordId, petId },
    });
    if (count === 0) {
      throw new ResourceNotFoundException('Registro do histórico', recordId);
    }
  }
}
