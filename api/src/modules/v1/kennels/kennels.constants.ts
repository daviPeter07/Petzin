export const KENNEL_ERROR_CODES = {
  KENNEL_HAS_RESERVATIONS: 'KENNEL_HAS_RESERVATIONS',
} as const;

export const KENNEL_STATUSES = ['FREE', 'OCCUPIED', 'INACTIVE'] as const;
export type KennelStatus = (typeof KENNEL_STATUSES)[number];
