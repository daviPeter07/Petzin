import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { PASSWORD_MIN_LENGTH } from '@/utils/constants/app.constants';

export class RegisterDto {
  @ApiProperty({ example: 'Ana Souza', maxLength: 120 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name: string;

  @ApiProperty({
    example: 'ana@petzin.com',
    format: 'email',
    maxLength: 160,
  })
  @IsEmail()
  @MaxLength(160)
  email: string;

  @ApiProperty({
    example: 'senha-segura',
    format: 'password',
    minLength: PASSWORD_MIN_LENGTH,
  })
  @IsString()
  @MinLength(PASSWORD_MIN_LENGTH)
  @MaxLength(72) // limite do bcrypt
  password: string;
}
