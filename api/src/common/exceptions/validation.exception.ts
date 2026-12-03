import { HttpStatus } from '@nestjs/common';
import { ERROR_CODES } from '@/utils/constants/error-codes.constants';
import { AppException } from './app.exception';

export interface FieldError {
  field: string;
  messages: string[];
}

export class ValidationException extends AppException {
  constructor(readonly errors: FieldError[]) {
    super(
      HttpStatus.BAD_REQUEST,
      ERROR_CODES.VALIDATION_FAILED,
      'Os dados enviados são inválidos.',
    );
  }
}
