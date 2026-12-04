import { apiClient } from '@/lib/apiClient';
import { ApiService } from '@/lib/apiService';
import type { Pet, PetPayload, PetsSummary } from '@/schemas/pet';

class PetsService extends ApiService<Pet, PetPayload> {
  constructor() {
    super({ basePath: '/pets' });
  }

  async summary(signal?: AbortSignal): Promise<PetsSummary> {
    return (
      await apiClient.get<PetsSummary>(
        `${this.basePath}/summary`,
        undefined,
        signal,
      )
    ).data;
  }
}

export const petsService = new PetsService();
