import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Public } from '@/common/decorators/public.decorator';
import { ErrorResponseDto } from '@/common/dto/error-response.dto';
import { SWAGGER_BEARER_AUTH } from '@/utils/constants/app.constants';
import { AuthService } from './auth.service';
import { CurrentUser } from './decorators/current-user.decorator';
import { LoginDto } from './dtos/login.dto';
import { RefreshTokenDto } from './dtos/refresh-token.dto';
import { RegisterDto } from './dtos/register.dto';
import type { AuthenticatedUser } from './types/authenticated-user.type';

const AUTH_RESPONSE_EXAMPLE = {
  accessToken: 'jwt-access-token',
  refreshToken: 'jwt-refresh-token',
  user: {
    id: 'b7f7be1f-3bbb-4d1e-a0ef-9d6c7b57f4da',
    name: 'Ana Souza',
    email: 'ana@petzin.com',
  },
};

@ApiTags('Autenticação')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register')
  @ApiOperation({
    summary: 'Cadastrar usuário',
    description:
      'Cria um usuário administrador e retorna os tokens de autenticação.',
  })
  @ApiCreatedResponse({
    description: 'Usuário cadastrado e autenticado.',
    schema: { example: AUTH_RESPONSE_EXAMPLE },
  })
  @ApiConflictResponse({
    description: 'E-mail já cadastrado.',
    type: ErrorResponseDto,
  })
  register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Autenticar',
    description:
      'Valida e-mail e senha e retorna access token e refresh token.',
  })
  @ApiOkResponse({
    description: 'Login realizado.',
    schema: { example: AUTH_RESPONSE_EXAMPLE },
  })
  @ApiUnauthorizedResponse({
    description: 'Credenciais inválidas.',
    type: ErrorResponseDto,
  })
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Renovar tokens',
    description: 'Valida o refresh token e emite um novo par de tokens.',
  })
  @ApiOkResponse({
    description: 'Tokens renovados.',
    schema: { example: AUTH_RESPONSE_EXAMPLE },
  })
  @ApiUnauthorizedResponse({
    description: 'Refresh token inválido ou expirado.',
    type: ErrorResponseDto,
  })
  refreshTokens(@Body() refreshTokenDto: RefreshTokenDto) {
    return this.authService.refreshTokens(refreshTokenDto);
  }

  @ApiBearerAuth(SWAGGER_BEARER_AUTH)
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Encerrar sessão',
    description: 'Finaliza a sessão no cliente. Exige access token válido.',
  })
  @ApiOkResponse({
    schema: { example: { message: 'Logout realizado com sucesso.' } },
  })
  @ApiUnauthorizedResponse({
    description: 'Access token ausente ou inválido.',
    type: ErrorResponseDto,
  })
  logout() {
    return this.authService.logout();
  }

  @ApiBearerAuth(SWAGGER_BEARER_AUTH)
  @Get('me')
  @ApiOperation({
    summary: 'Usuário autenticado',
    description: 'Retorna o usuário dono do access token.',
  })
  @ApiOkResponse({ schema: { example: { user: AUTH_RESPONSE_EXAMPLE.user } } })
  @ApiUnauthorizedResponse({
    description: 'Access token ausente ou inválido.',
    type: ErrorResponseDto,
  })
  me(@CurrentUser() user: AuthenticatedUser) {
    return this.authService.me(user);
  }
}
