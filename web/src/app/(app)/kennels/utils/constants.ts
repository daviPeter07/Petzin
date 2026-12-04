import type { DeleteTexts } from '@/components/table/delete-confirm-dialog';

export const deactivateKennelTexts = (number: number): DeleteTexts => ({
  title: `Desativar o canil ${number}`,
  description:
    'Canil inativo não recebe reservas novas. Use para reforma ou manutenção; dá para ativar de novo a qualquer momento.',
  confirmLabel: 'Desativar',
  pendingLabel: 'Desativando…',
});
