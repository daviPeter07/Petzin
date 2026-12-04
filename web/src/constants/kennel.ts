import type { StatusTone } from '@/components/details/status-chip';
import type { KennelStatus } from '@/schemas/kennel';

export const KENNEL_STATUS: Record<
  KennelStatus,
  { label: string; tone: StatusTone }
> = {
  FREE: { label: 'Livre', tone: 'success' },
  OCCUPIED: { label: 'Ocupado', tone: 'highlight' },
  INACTIVE: { label: 'Inativo', tone: 'muted' },
};
