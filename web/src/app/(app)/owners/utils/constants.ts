import type { DeleteTexts } from '@/components/table/delete-confirm-dialog';

export const OWNERS_PATH = '/owners';
export const OWNERS_FILTER_KEYS = ['search'] as const;
export const CREATE_OWNER_ACTION = 'create';

export const OWNER_LIMITS = { nameLength: 120 } as const;

export const OWNER_MODAL_TEXT = {
  create: {
    title: 'Novo tutor',
    description: 'Nome e telefone de quem traz o pet.',
  },
  edit: {
    title: 'Editar tutor',
    description: 'O novo telefone vale para todas as reservas do tutor.',
  },
} as const;

export const DELETE_OWNER_TEXTS: DeleteTexts = {
  title: 'Excluir tutor',
  description:
    'O cadastro some da lista. Tutor com pets não pode ser excluído: exclua ou transfira os pets antes.',
};

export const OWNER_FORM_FIELDS = ['name', 'phone'] as const;
