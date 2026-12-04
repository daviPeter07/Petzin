export const PERIOD_OPTIONS = [
  { value: '7', label: 'Últimos 7 dias' },
  { value: '30', label: 'Últimos 30 dias' },
  { value: '90', label: 'Últimos 90 dias' },
  { value: 'all', label: 'Todo o período' },
] as const;

export const PERIOD_VALUES = ['7', '30', '90', 'all'] as const;
export const DEFAULT_PERIOD = '30';

export type Period = (typeof PERIOD_VALUES)[number];
