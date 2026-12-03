import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { StateConflictException } from '@/common/exceptions/state-conflict.exception';
import { normalizeEmail } from '@/utils/functions/normalize-email.function';
import { PrismaService } from '@/prisma/prisma.service';
import { LoginDto } from './dtos/login.dto';
import { RefreshTokenDto } from './dtos/refresh-token.dto';
import { RegisterDto } from './dtos/register.dto';
import { HashingService } from './hashing/hashing.service';
import { AuthResponse } from './types/auth-response.type';
import { AuthenticatedUser } from './types/authenticated-user.type';
import { JwtPayload } from './types/jwt-payload.type';

const INVALID_CREDENTIALS = 'Credenciais inválidas.';
const INVALID_REFRESH_TOKEN = 'Refresh token inválido.';

const USER_SELECT = { id: true, name: true, email: true } as const;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly hashingService: HashingService,
    private readonly jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto): Promise<AuthResponse> {
    const email = normalizeEmail(registerDto.email);
    await this.ensureEmailIsAvailable(email);

    // Se dois cadastros com o mesmo e-mail chegarem juntos, o UNIQUE do banco
    // barra o segundo e o filtro global responde 409.
    const user = await this.prisma.user.create({
      data: {
        name: registerDto.name.trim(),
        email,
        passwordHash: await this.hashingService.hash(registerDto.password),
      },
      select: USER_SELECT,
    });

    return this.createAuthResponse(user);
  }

  async login(loginDto: LoginDto): Promise<AuthResponse> {
    const user = await this.prisma.user.findUnique({
      where: { email: normalizeEmail(loginDto.email) },
    });

    const passwordIsValid =
      user &&
      (await this.hashingService.compare(loginDto.password, user.passwordHash));

    if (!user || !passwordIsValid) {
      throw new UnauthorizedException(INVALID_CREDENTIALS);
    }

    return this.createAuthResponse({
      id: user.id,
      name: user.name,
      email: user.email,
    });
  }

  async refreshTokens(refreshTokenDto: RefreshTokenDto): Promise<AuthResponse> {
    const payload = await this.verifyRefreshToken(refreshTokenDto.refreshToken);
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: USER_SELECT,
    });

    if (!user) {
      throw new UnauthorizedException(INVALID_REFRESH_TOKEN);
    }

    return this.createAuthResponse(user);
  }

  me(user: AuthenticatedUser) {
    return { user };
  }

  // Tokens stateless: o logout acontece no cliente, que descarta os tokens.
  logout() {
    return { message: 'Logout realizado com sucesso.' };
  }

  private async ensureEmailIsAvailable(email: string): Promise<void> {
    const existing = await this.prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existing) {
      throw new StateConflictException(
        'EMAIL_ALREADY_REGISTERED',
        'Este e-mail já está cadastrado.',
      );
    }
  }

  private async verifyRefreshToken(token: string): Promise<JwtPayload> {
    try {
      return await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret: this.configService.getOrThrow<string>('jwtRefreshSecret'),
      });
    } catch {
      throw new UnauthorizedException(INVALID_REFRESH_TOKEN);
    }
  }

  private async createAuthResponse(
    user: AuthenticatedUser,
  ): Promise<AuthResponse> {
    const payload: JwtPayload = { sub: user.id, email: user.email };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.getOrThrow<string>('jwtSecret'),
        expiresIn: this.getExpiresIn('jwtExpiresIn'),
      }),
      this.jwtService.signAsync(payload, {
        secret: this.configService.getOrThrow<string>('jwtRefreshSecret'),
        expiresIn: this.getExpiresIn('jwtRefreshExpiresIn'),
      }),
    ]);

    return { accessToken, refreshToken, user };
  }

  private getExpiresIn(configKey: 'jwtExpiresIn' | 'jwtRefreshExpiresIn') {
    return this.configService.getOrThrow<string>(
      configKey,
    ) as JwtSignOptions['expiresIn'];
  }
}
