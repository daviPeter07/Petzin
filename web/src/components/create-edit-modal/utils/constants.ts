import type { ModalMode, ModalSize } from './types';

export const SUBMIT_LABELS: Record<ModalMode, string> = {
  create: 'Criar',
  edit: 'Salvar alterações',
};

export const PENDING_LABEL = 'Salvando…';
export const CANCEL_LABEL = 'Cancelar';
export const NEXT_LABEL = 'Próximo';
export const BACK_LABEL = 'Voltar';

export const SIZE_CLASSES: Record<ModalSize, string> = {
  sm: 'sm:max-w-md',
  md: 'sm:max-w-xl',
  lg: 'sm:max-w-3xl',
};

export const COLUMNS_CLASSES: Record<1 | 2, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
};
