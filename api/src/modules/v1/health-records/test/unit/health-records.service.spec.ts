import { ConfigService } from '@nestjs/config';
import { BusinessRuleException } from '@/common/exceptions/business-rule.exception';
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
    },
  };
  const petsService = { ensureExists: jest.fn().mockResolvedValue(undefined) };
  const config = { getOrThrow: () => 'America/Manaus' };
  const service = new HealthRecordsService(
    prisma as unknown as PrismaService,
    petsService as unknown as PetsService,
    config as unknown as ConfigService,
  );
  return { service, prisma };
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
});
