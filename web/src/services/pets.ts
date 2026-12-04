import { apiClient } from '@/lib/apiClient';
import { ApiService } from '@/lib/apiService';
import type { Pet, PetPayload, PetsSummary } from '@/schemas/pet';

class PetsService extends ApiService<Pet, PetPayload> {
  constructor() {
    super({ basePath: '/pets' });
  }

  async uploadPhoto(id: string, photo: File): Promise<Pet> {
    const form = new FormData();
    form.append('photo', photo);
    return (await apiClient.put<Pet>(`${this.basePath}/${id}/photo`, form))
      .data;
  }

  async removePhoto(id: string): Promise<void> {
    await apiClient.delete<void>(`${this.basePath}/${id}/photo`);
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
