import type { StatusTone } from '@/components/details/status-chip';
import type { HealthRecordType } from '@/schemas/health-record';

export const HEALTH_RECORD_TYPE: Record<
  HealthRecordType,
  { label: string; tone: StatusTone }
> = {
  VACCINE: { label: 'Vacina', tone: 'success' },
  CONSULTATION: { label: 'Consulta', tone: 'muted' },
  MEDICATION: { label: 'Medicação', tone: 'highlight' },
  ALLERGY: { label: 'Alergia', tone: 'danger' },
  NOTE: { label: 'Observação', tone: 'warning' },
};

export const HEALTH_RECORD_TYPE_OPTIONS = Object.entries(
  HEALTH_RECORD_TYPE,
).map(([value, { label }]) => ({ value, label }));
