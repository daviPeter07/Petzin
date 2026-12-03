import { HttpStatus } from '@nestjs/common';
import { AppException } from './app.exception';

export class StateConflictException extends AppException {
  constructor(
    code: string,
    message: string,
    details?: Record<string, unknown>,
  ) {
    super(HttpStatus.CONFLICT, code, message, details);
  }
}
