import { HttpStatus } from '@nestjs/common';
import { ERROR_CODES } from '@/utils/constants/error-codes.constants';
import { AppException } from './app.exception';

export class ResourceNotFoundException extends AppException {
  constructor(resource: string, id: string | number) {
    super(
      HttpStatus.NOT_FOUND,
      ERROR_CODES.RESOURCE_NOT_FOUND,
      `${resource} com id ${id} não foi encontrado.`,
      { resource, id },
    );
  }
}
