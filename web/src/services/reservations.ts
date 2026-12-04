import { apiClient } from '@/lib/apiClient';
import { ApiService } from '@/lib/apiService';
import type {
  Availability,
  Reservation,
  ReservationPayload,
  ReservationsSummary,
} from '@/schemas/reservation';

class ReservationsService extends ApiService<Reservation, ReservationPayload> {
  constructor() {
    super({ basePath: '/reservations' });
  }

  async cancel(id: string): Promise<Reservation> {
    return (await apiClient.patch<Reservation>(`${this.basePath}/${id}/cancel`))
      .data;
  }

  async summary(
    from: string | undefined,
    signal?: AbortSignal,
  ): Promise<ReservationsSummary> {
    return (
      await apiClient.get<ReservationsSummary>(
        `${this.basePath}/summary`,
        { from },
        signal,
      )
    ).data;
  }

  async availability(
    checkIn: string,
    checkOut: string,
    signal?: AbortSignal,
  ): Promise<Availability> {
    return (
      await apiClient.get<Availability>(
        '/availability',
        { checkIn, checkOut },
        signal,
      )
    ).data;
  }
}

export const reservationsService = new ReservationsService();
