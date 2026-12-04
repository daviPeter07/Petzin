import { apiClient } from '@/lib/apiClient';
import type {
  HealthRecord,
  HealthRecordPayload,
} from '@/schemas/health-record';

const path = (petId: string) => `/pets/${petId}/health-records`;

export const healthRecordsService = {
  async list(petId: string, signal?: AbortSignal): Promise<HealthRecord[]> {
    return (await apiClient.get<HealthRecord[]>(path(petId), undefined, signal))
      .data;
  },

  async create(
    petId: string,
    payload: HealthRecordPayload,
  ): Promise<HealthRecord> {
    return (await apiClient.post<HealthRecord>(path(petId), payload)).data;
  },

  async remove(petId: string, recordId: string): Promise<void> {
    await apiClient.delete<void>(`${path(petId)}/${recordId}`);
  },
};
