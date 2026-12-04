export const DAILY_RATE_MODAL_TEXT = {
  title: 'Alterar diária',
  description:
    'O novo valor vale para as reservas feitas daqui em diante; as já feitas mantêm a diária da época.',
  submitLabel: 'Salvar diária',
} as const;

export const DAILY_RATE_FORM_FIELDS = ['amount'] as const;

/** NUMERIC(10,2) in the database: up to R$ 99.999.999,99. */
export const MAX_DAILY_RATE_CENTS = 9_999_999_999;
