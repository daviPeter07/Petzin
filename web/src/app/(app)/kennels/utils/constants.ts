import { KENNEL_STATUSES } from '@/schemas/kennel';
import type { DeleteTexts } from '@/components/table/delete-confirm-dialog';

export const deactivateKennelTexts = (number: number): DeleteTexts => ({
  title: `Desativar o canil ${number}`,
  description:
    'Canil inativo não recebe reservas novas. Use para reforma ou manutenção; dá para ativar de novo a qualquer momento.',
  confirmLabel: 'Desativar',
  pendingLabel: 'Desativando…',
});

export const KENNELS_PATH = '/kennels';
export const KENNEL_STATUS_FILTERS = KENNEL_STATUSES;

/** Anchor of a kennel's card, linked from the reservations table. */
export const kennelAnchor = (number: number) => `canil-${number}`;
