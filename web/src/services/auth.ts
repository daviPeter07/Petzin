import { apiClient } from '@/lib/apiClient';
import type {
  LoginPayload,
  RegisterPayload,
  SessionResponse,
  User,
} from '@/schemas/user';

export const authService = {
  async login(payload: LoginPayload): Promise<User> {
    return (await apiClient.post<SessionResponse>('/auth/login', payload)).data
      .user;
  },

  async register(payload: RegisterPayload): Promise<User> {
    return (await apiClient.post<SessionResponse>('/auth/register', payload))
      .data.user;
  },

  async logout(): Promise<void> {
    await apiClient.post<void>('/auth/logout');
  },

  async me(signal?: AbortSignal): Promise<User> {
    return (await apiClient.get<SessionResponse>('/auth/me', undefined, signal))
      .data.user;
  },
};
