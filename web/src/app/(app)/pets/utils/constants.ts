import type { DeleteTexts } from '@/components/table/delete-confirm-dialog';

export const PETS_PATH = '/pets';
export const PETS_FILTER_KEYS = ['search', 'species'] as const;
export const CREATE_PET_ACTION = 'create';

export const PET_LIMITS = {
  nameLength: 80,
  breedLength: 80,
  descriptionLength: 500,
} as const;

export const PET_MODAL_TEXT = {
  create: {
    title: 'Novo pet',
    description: 'Todo pet pertence a um tutor já cadastrado.',
  },
  edit: {
    title: 'Editar pet',
    description: 'A espécie define se o pet pode dividir canil.',
  },
} as const;

export const HEALTH_RECORD_MODAL_TEXT = {
  title: 'Registrar no histórico',
  description:
    'Vacina, consulta, medicação, alergia ou observação que já aconteceu.',
  submitLabel: 'Registrar',
} as const;

export const DELETE_PET_TEXTS: DeleteTexts = {
  title: 'Excluir pet',
  description:
    'A ficha deixa de aparecer. Pet com histórico médico não pode ser excluído, para o histórico não se perder.',
};

export const DELETE_HEALTH_RECORD_TEXTS: DeleteTexts = {
  title: 'Remover do histórico',
  description:
    'Use só para um registro lançado por engano. Esta ação não pode ser desfeita.',
  confirmLabel: 'Remover',
  pendingLabel: 'Removendo…',
};

export const PET_FORM_FIELDS = ['name', 'species', 'breed', 'ownerId'] as const;
export const HEALTH_RECORD_FORM_FIELDS = [
  'type',
  'recordedOn',
  'description',
] as const;

/** The owner select loads them all, sorted by name; enough for a single hotel's front desk. */
export const OWNER_OPTIONS_LIMIT = 100;
