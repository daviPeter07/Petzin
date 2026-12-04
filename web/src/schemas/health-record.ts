export const HEALTH_RECORD_TYPES = [
  'VACCINE',
  'CONSULTATION',
  'MEDICATION',
  'ALLERGY',
  'NOTE',
] as const;
export type HealthRecordType = (typeof HEALTH_RECORD_TYPES)[number];

export interface HealthRecord {
  id: string;
  type: HealthRecordType;
  /** Calendar date, `AAAA-MM-DD`. */
  recordedOn: string;
  description: string;
  createdAt: string;
}

export interface HealthRecordPayload {
  type: HealthRecordType;
  recordedOn: string;
  description: string;
}
