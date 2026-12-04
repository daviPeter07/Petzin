import type { HealthRecordType } from '@prisma/client';

export type HealthRecordResponse = {
  id: string;
  type: HealthRecordType;
  recordedOn: string;
  description: string;
  createdAt: string;
};
