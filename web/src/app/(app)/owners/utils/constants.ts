import type { DeleteTexts } from '@/components/table/delete-confirm-dialog';

export const OWNERS_PATH = '/owners';
export const OWNERS_FILTER_KEYS = [
  'search',
  'hasPets',
  'createdWithin',
] as const;

export const HAS_PETS_OPTIONS = [
  { value: 'true', label: 'Com pets' },
  { value: 'false', label: 'Sem pets' },
] as const;

export const CREATED_WITHIN_OPTIONS = [
  { value: '7', label: 'Últimos 7 dias' },
  { value: '30', label: 'Últimos 30 dias' },
  { value: '90', label: 'Últimos 90 dias' },
] as const;
export const CREATE_OWNER_ACTION = 'create';

export const DELETE_OWNER_TEXTS: DeleteTexts = {
  title: 'Excluir tutor',
  description:
    'O cadastro some da lista. Tutor com pets não pode ser excluído: exclua ou transfira os pets antes.',
};
