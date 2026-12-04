import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { handleApiError, isApiError } from '@/schemas/base';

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

/** Field errors go under their fields; anything else becomes the form's alert. */
export function showFormError<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[],
) {
  if (!applyApiErrors(error, setError, fields)) {
    setError('root.server', { message: handleApiError(error) });
  }
}
