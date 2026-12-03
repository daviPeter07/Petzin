import { HttpStatus } from '@nestjs/common';
import { AppException } from './app.exception';

export class BusinessRuleException extends AppException {
  constructor(
    code: string,
    message: string,
    details?: Record<string, unknown>,
  ) {
    super(HttpStatus.UNPROCESSABLE_ENTITY, code, message, details);
  }
}
