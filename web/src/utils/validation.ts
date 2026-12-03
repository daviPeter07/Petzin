import { VALIDATION_MESSAGES } from '@/constants/validation-messages';

export function maxLengthMessage(max: number): string {
  return VALIDATION_MESSAGES.maxLength.replace(
    ':max',
    max.toLocaleString('pt-BR'),
  );
}

export function minLengthMessage(min: number): string {
  return VALIDATION_MESSAGES.minLength.replace(
    ':min',
    min.toLocaleString('pt-BR'),
  );
}
