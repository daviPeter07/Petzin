import { apiClient } from '@/lib/apiClient';
import { ApiService } from '@/lib/apiService';
import type {
  Owner,
  OwnerDetails,
  OwnerPayload,
  OwnersSummary,
} from '@/schemas/owner';

class OwnersService extends ApiService<Owner, OwnerPayload> {
  constructor() {
    super({ basePath: '/owners' });
  }

  async details(id: string, signal?: AbortSignal): Promise<OwnerDetails> {
    return (
      await apiClient.get<OwnerDetails>(
        `${this.basePath}/${id}`,
        undefined,
        signal,
      )
    ).data;
  }

  async summary(signal?: AbortSignal): Promise<OwnersSummary> {
    return (
      await apiClient.get<OwnersSummary>(
        `${this.basePath}/summary`,
        undefined,
        signal,
      )
    ).data;
  }
}

export const ownersService = new OwnersService();
