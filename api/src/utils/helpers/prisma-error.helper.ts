import { Prisma } from '@prisma/client';

export const PRISMA_ERROR = {
  UNIQUE_CONSTRAINT: 'P2002',
  FOREIGN_KEY_CONSTRAINT: 'P2003',
  RECORD_NOT_FOUND: 'P2025',
  TRANSACTION_CONFLICT: 'P2034',
} as const;

export function isPrismaKnownError(
  error: unknown,
): error is Prisma.PrismaClientKnownRequestError {
  return error instanceof Prisma.PrismaClientKnownRequestError;
}

export function getUniqueConstraintFields(
  error: Prisma.PrismaClientKnownRequestError,
): string[] {
  const target = error.meta?.target;
  if (Array.isArray(target)) return target.map(String);
  if (typeof target === 'string') return [target];
  return [];
}

/** PostgreSQL errors Prisma doesn't model (EXCLUDE, CHECK, lock timeout) reach us as raw SQLSTATE codes. */
export const POSTGRES_ERROR = {
  EXCLUSION_VIOLATION: '23P01',
  CHECK_VIOLATION: '23514',
  LOCK_NOT_AVAILABLE: '55P03',
} as const;

export function getPostgresErrorCode(error: unknown): string | undefined {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError ||
    error instanceof Prisma.PrismaClientUnknownRequestError
  ) {
    const meta = (error as { meta?: { code?: unknown } }).meta;
    if (typeof meta?.code === 'string') return meta.code;
    return /\b(23P01|23514|55P03)\b/.exec(error.message)?.[1];
  }
  return undefined;
}
