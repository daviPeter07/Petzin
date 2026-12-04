export const SWAGGER_BEARER_AUTH = 'bearer';

export const IS_PUBLIC_KEY = 'isPublic';

export const PASSWORD_SALT_ROUNDS = 10;

export const PASSWORD_MIN_LENGTH = 8;

export const DEFAULT_PER_PAGE = 10;
export const MAX_PER_PAGE = 100;
export const SORT_ORDERS = ['asc', 'desc'] as const;
export type SortOrder = (typeof SORT_ORDERS)[number];
