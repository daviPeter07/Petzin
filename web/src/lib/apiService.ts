import { apiClient } from '@/lib/apiClient';
import type { PaginatedResponse } from '@/schemas/base';

export interface ListParams {
  page?: number;
  perPage?: number;
  search?: string;
  sort?: string;
  order?: 'asc' | 'desc';
  [key: string]: string | number | boolean | null | undefined;
}

export interface BaseServiceOptions {
  basePath: string;
}

export abstract class ApiService<
  T extends { id: string },
  CreateInput = Partial<T>,
  UpdateInput = Partial<CreateInput>,
> {
  protected basePath: string;

  constructor(options: BaseServiceOptions) {
    this.basePath = options.basePath;
  }

  async list(
    params?: ListParams,
    signal?: AbortSignal,
  ): Promise<PaginatedResponse<T>> {
    const response = await apiClient.get<PaginatedResponse<T>>(
      this.basePath,
      params,
      signal,
    );
    return response.data;
  }

  async get(id: string, signal?: AbortSignal): Promise<T> {
    const response = await apiClient.get<T>(
      `${this.basePath}/${id}`,
      undefined,
      signal,
    );
    return response.data;
  }

  async create(data: CreateInput): Promise<T> {
    const response = await apiClient.post<T>(this.basePath, data);
    return response.data;
  }

  async update(id: string, data: UpdateInput): Promise<T> {
    const response = await apiClient.patch<T>(`${this.basePath}/${id}`, data);
    return response.data;
  }

  async delete(id: string): Promise<void> {
    await apiClient.delete<void>(`${this.basePath}/${id}`);
  }
}
