import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PASSWORD_SALT_ROUNDS } from '@/utils/constants/app.constants';
import { HashingService } from './hashing.service';

@Injectable()
export class BcryptService extends HashingService {
  hash(value: string) {
    return bcrypt.hash(value, PASSWORD_SALT_ROUNDS);
  }

  compare(value: string, hash: string) {
    return bcrypt.compare(value, hash);
  }
}
