import { apiClient } from '@/lib/apiClient';
import type { Kennel } from '@/schemas/kennel';

export const kennelsService = {
  async list(signal?: AbortSignal): Promise<Kennel[]> {
    return (await apiClient.get<Kennel[]>('/kennels', undefined, signal)).data;
  },

  async setActive(id: string, active: boolean): Promise<Kennel> {
    return (await apiClient.patch<Kennel>(`/kennels/${id}`, { active })).data;
  },
};
