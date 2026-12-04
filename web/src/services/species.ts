import { apiClient } from '@/lib/apiClient';
import type { Species, SpeciesPayload } from '@/schemas/species';

export const speciesService = {
  async list(signal?: AbortSignal): Promise<Species[]> {
    return (await apiClient.get<Species[]>('/species', undefined, signal)).data;
  },

  async create(payload: SpeciesPayload): Promise<Species> {
    return (await apiClient.post<Species>('/species', payload)).data;
  },
};
