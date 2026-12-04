export const OWNER_LIMITS = { nameLength: 120 } as const;

export const OWNER_MODAL_TEXT = {
  create: {
    title: 'Novo tutor',
    description: 'Quem traz os pets e os pets dele.',
  },
  /** Opened from the pet form, where the pet is the one being registered. */
  createOnly: {
    title: 'Novo tutor',
    description: 'Nome e telefone de quem traz o pet.',
  },
  edit: {
    title: 'Editar tutor',
    description: 'O novo telefone vale para todas as reservas do tutor.',
  },
} as const;

export const OWNER_STEPS = ['Tutor', 'Pets'] as const;
/** Same cap as the API. */
export const OWNER_MAX_PETS = 10;
export const EMPTY_OWNER_PET = { name: '', speciesId: '', breed: '' };
export const OWNER_STEP_FIELDS = ['name', 'phone'] as const;

export const OWNER_FORM_FIELDS = ['name', 'phone'] as const;
