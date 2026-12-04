import { CalendarXIcon } from 'lucide-react';
import { RESERVATION_STATUS_OPTIONS } from '@/constants/reservation';
import type { DeleteTexts } from '@/components/table/delete-confirm-dialog';

export const RESERVATIONS_PATH = '/reservations';
export const RESERVATIONS_FILTER_KEYS = [
  'search',
  'pet',
  'owner',
  'checkIn',
  'checkOut',
  'checkInFrom',
  'checkInTo',
  'status',
] as const;

export const RESERVATION_STATUS_FILTER_OPTIONS = [
  { value: 'ACTIVE', label: 'Não canceladas' },
  ...RESERVATION_STATUS_OPTIONS,
];
export const RESERVATION_FORM_FIELDS = [
  'ownerId',
  'petIds',
  'checkIn',
  'checkOut',
] as const;
export const CREATE_RESERVATION_ACTION = 'create';

export const RESERVATION_MODAL_TEXT = {
  title: 'Nova reserva',
  description:
    'O canil é escolhido sozinho: o livre de menor número no período.',
  submitLabel: 'Confirmar reserva',
} as const;

export const CANCEL_RESERVATION_TEXTS: DeleteTexts & {
  actionLabel: string;
  icon: typeof CalendarXIcon;
} = {
  title: 'Cancelar reserva',
  description:
    'O canil fica livre para outras reservas. A reserva continua no histórico como cancelada.',
  confirmLabel: 'Cancelar reserva',
  pendingLabel: 'Cancelando…',
  actionLabel: 'Cancelar',
  icon: CalendarXIcon,
};

export const PETS_RULE_MESSAGES = {
  none: 'Escolha pelo menos um pet.',
  tooMany: 'Um canil recebe no máximo 2 pets.',
  onlyDogs: 'Dois pets só dividem canil se forem cachorros.',
} as const;

export const DATE_RULE_MESSAGES = {
  past: 'A entrada não pode ser no passado.',
  order: 'A saída precisa ser depois da entrada.',
  tooLong: 'Uma reserva tem no máximo 90 diárias.',
} as const;
