import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { isApiError } from '@/schemas/base';

export function applyApiErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[],
): boolean {
  if (!isApiError(error)) return false;

  const known = error.fieldErrors.filter((fieldError) =>
    fields.includes(fieldError.field as Path<T>),
  );
  known.forEach(({ field, messages }) =>
    setError(field as Path<T>, { message: messages[0] }),
  );

  if (known.length === 0) {
    setError('root.server', { message: error.message });
  }
  return true;
}
