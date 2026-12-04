export const HEALTH_RECORD_ERROR_CODES = {
  HEALTH_RECORD_IN_FUTURE: 'HEALTH_RECORD_IN_FUTURE',
} as const;

export const HEALTH_RECORD_LIMITS = { descriptionLength: 500 } as const;

export const HEALTH_RECORD_SELECT = {
  id: true,
  type: true,
  recordedOn: true,
  description: true,
  createdAt: true,
} as const;
