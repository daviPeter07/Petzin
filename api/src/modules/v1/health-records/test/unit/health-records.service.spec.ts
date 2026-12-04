import { ConfigService } from '@nestjs/config';
import { BusinessRuleException } from '@/common/exceptions/business-rule.exception';
import { ResourceNotFoundException } from '@/common/exceptions/resource-not-found.exception';
import { HealthRecordsService } from '@/modules/v1/health-records/health-records.service';
import { PetsService } from '@/modules/v1/pets/pets.service';
import { PrismaService } from '@/prisma/prisma.service';

function setup() {
  const prisma = {
    healthRecord: {
      create: jest.fn((args: { data: { recordedOn: Date } }) =>
        Promise.resolve({
          id: 'record-1',
          type: 'VACCINE',
          description: 'V10',
          recordedOn: args.data.recordedOn,
          createdAt: new Date('2026-12-04T15:00:00Z'),
        }),
      ),
      findMany: jest.fn().mockResolvedValue([]),
      deleteMany: jest.fn().mockResolvedValue({ count: 1 }),
    },
  };
  const petsService = { ensureExists: jest.fn().mockResolvedValue(undefined) };
  const config = { getOrThrow: () => 'America/Manaus' };
  const service = new HealthRecordsService(
    prisma as unknown as PrismaService,
    petsService as unknown as PetsService,
    config as unknown as ConfigService,
  );
  return { service, prisma, petsService };
}

// 01:00 UTC on Dec 5 is 21:00 of Dec 4 in Manaus.
const NOW = new Date('2026-12-05T01:00:00Z');

describe('HealthRecordsService.create', () => {
  it('aceita registro de hoje no fuso do hotel', async () => {
    const { service } = setup();
    const record = await service.create(
      'pet-1',
      { type: 'VACCINE', recordedOn: '2026-12-04', description: 'V10' },
      NOW,
    );

    expect(record.recordedOn).toBe('2026-12-04');
  });

  it('aceita registros de datas anteriores', async () => {
    const { service, prisma, petsService } = setup();
    const record = await service.create(
      'pet-1',
      { type: 'ALLERGY', recordedOn: '2026-11-20', description: 'Alergia alimentar' },
      NOW,
    );

    expect(record.recordedOn).toBe('2026-12-04');
    expect(petsService.ensureExists).toHaveBeenCalledWith('pet-1');
    expect(prisma.healthRecord.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          petId: 'pet-1',
          type: 'ALLERGY',
          recordedOn: new Date('2026-11-20T00:00:00.000Z'),
          description: 'Alergia alimentar',
        },
      }),
    );
  });

  it('recusa data futura com 422', async () => {
    const { service, prisma } = setup();

    await expect(
      service.create(
        'pet-1',
        { type: 'VACCINE', recordedOn: '2026-12-05', description: 'V10' },
        NOW,
      ),
    ).rejects.toBeInstanceOf(BusinessRuleException);

    expect(prisma.healthRecord.create).not.toHaveBeenCalled();
  });

  it('não tenta criar registro para um pet inexistente', async () => {
    const { service, prisma, petsService } = setup();
    petsService.ensureExists.mockRejectedValue(
      new ResourceNotFoundException('Pet', 'pet-404'),
    );

    await expect(
      service.create(
        'pet-404',
        { type: 'VACCINE', recordedOn: '2026-12-04', description: 'V10' },
        NOW,
      ),
    ).rejects.toBeInstanceOf(ResourceNotFoundException);

    expect(prisma.healthRecord.create).not.toHaveBeenCalled();
  });
});

describe('HealthRecordsService.list', () => {
  it('lista os registros do pet em ordem decrescente e converte as datas', async () => {
    const { service, prisma, petsService } = setup();
    prisma.healthRecord.findMany.mockResolvedValue([
      {
        id: 'record-2',
        type: 'MEDICATION',
        recordedOn: new Date('2026-12-03T00:00:00.000Z'),
        description: 'Antibiótico',
        createdAt: new Date('2026-12-03T15:00:00.000Z'),
      },
      {
        id: 'record-1',
        type: 'VACCINE',
        recordedOn: new Date('2026-11-20T00:00:00.000Z'),
        description: 'V10',
        createdAt: new Date('2026-11-20T15:00:00.000Z'),
      },
    ]);

    const records = await service.list('pet-1', {});

    expect(petsService.ensureExists).toHaveBeenCalledWith('pet-1');
    expect(prisma.healthRecord.findMany).toHaveBeenCalledWith({
      where: { petId: 'pet-1' },
      select: expect.any(Object),
      orderBy: [{ recordedOn: 'desc' }, { createdAt: 'desc' }],
    });
    expect(records).toEqual([
      {
        id: 'record-2',
        type: 'MEDICATION',
        recordedOn: '2026-12-03',
        description: 'Antibiótico',
        createdAt: '2026-12-03T15:00:00.000Z',
      },
      {
        id: 'record-1',
        type: 'VACCINE',
        recordedOn: '2026-11-20',
        description: 'V10',
        createdAt: '2026-11-20T15:00:00.000Z',
      },
    ]);
  });

  it('filtra os registros pelo tipo informado', async () => {
    const { service, prisma } = setup();

    await service.list('pet-1', { type: 'VACCINE' });

    expect(prisma.healthRecord.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { petId: 'pet-1', type: 'VACCINE' },
      }),
    );
  });

  it('não consulta o histórico quando o pet não existe', async () => {
    const { service, prisma, petsService } = setup();
    petsService.ensureExists.mockRejectedValue(
      new ResourceNotFoundException('Pet', 'pet-404'),
    );

    await expect(service.list('pet-404', {})).rejects.toBeInstanceOf(
      ResourceNotFoundException,
    );

    expect(prisma.healthRecord.findMany).not.toHaveBeenCalled();
  });
});

describe('HealthRecordsService.remove', () => {
  it('remove somente o registro pertencente ao pet informado', async () => {
    const { service, prisma } = setup();

    await expect(service.remove('pet-1', 'record-1')).resolves.toBeUndefined();

    expect(prisma.healthRecord.deleteMany).toHaveBeenCalledWith({
      where: { id: 'record-1', petId: 'pet-1' },
    });
  });

  it('retorna 404 quando o registro não existe ou não pertence ao pet', async () => {
    const { service, prisma } = setup();
    prisma.healthRecord.deleteMany.mockResolvedValue({ count: 0 });

    await expect(
      service.remove('pet-1', 'record-404'),
    ).rejects.toBeInstanceOf(ResourceNotFoundException);

    expect(prisma.healthRecord.deleteMany).toHaveBeenCalledWith({
      where: { id: 'record-404', petId: 'pet-1' },
    });
  });
});
