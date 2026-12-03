import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'ana@petzin.com', format: 'email' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'senha-segura', format: 'password' })
  @IsString()
  @IsNotEmpty()
  password: string;
}
