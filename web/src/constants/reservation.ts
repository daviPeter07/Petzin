import type { StatusTone } from '@/components/details/status-chip';
import type { ReservationStatus } from '@/schemas/reservation';

export const RESERVATION_STATUS: Record<
  ReservationStatus,
  { label: string; tone: StatusTone }
> = {
  CONFIRMED: { label: 'Confirmada', tone: 'success' },
  IN_PROGRESS: { label: 'Hospedado', tone: 'highlight' },
  COMPLETED: { label: 'Concluída', tone: 'muted' },
  CANCELLED: { label: 'Cancelada', tone: 'danger' },
};

export const RESERVATION_STATUS_OPTIONS = Object.entries(
  RESERVATION_STATUS,
).map(([value, { label }]) => ({ value, label }));

export const MAX_NIGHTS = 90;
export const MAX_PETS_PER_KENNEL = 2;
