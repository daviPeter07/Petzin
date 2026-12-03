import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { StateConflictException } from '@/common/exceptions/state-conflict.exception';
import { PrismaService } from '@/prisma/prisma.service';
import { AuthService } from '@/modules/v1/auth/auth.service';
import { HashingService } from '@/modules/v1/auth/hashing/hashing.service';

const CONFIG: Record<string, string> = {
  jwtSecret: 'access-secret',
  jwtRefreshSecret: 'refresh-secret',
  jwtExpiresIn: '1d',
  jwtRefreshExpiresIn: '7d',
};

const storedUser = {
  id: 'user-1',
  name: 'Ana Souza',
  email: 'ana@petzin.com',
  passwordHash: 'hashed:senha-segura',
};

function setup() {
  const prisma = {
    user: { findUnique: jest.fn(), create: jest.fn() },
  };
  const hashing: HashingService = {
    hash: jest.fn((value: string) => Promise.resolve(`hashed:${value}`)),
    compare: jest.fn((value: string, hash: string) =>
      Promise.resolve(hash === `hashed:${value}`),
    ),
  };
  const jwt = {
    signAsync: jest.fn((_payload: object, options: { secret: string }) =>
      Promise.resolve(`token-signed-with-${options.secret}`),
    ),
    verifyAsync: jest.fn(),
  };
  const config = {
    getOrThrow: jest.fn((key: string) => CONFIG[key]),
  };

  const service = new AuthService(
    prisma as unknown as PrismaService,
    config as unknown as ConfigService,
    hashing,
    jwt as unknown as JwtService,
  );

  return { service, prisma, hashing, jwt };
}

describe('AuthService', () => {
  describe('register', () => {
    it('normaliza o e-mail, guarda só o hash da senha e devolve os tokens', async () => {
      const { service, prisma } = setup();
      prisma.user.findUnique.mockResolvedValue(null);
      prisma.user.create.mockResolvedValue({
        id: 'user-1',
        name: 'Ana Souza',
        email: 'ana@petzin.com',
      });

      const result = await service.register({
        name: ' Ana Souza ',
        email: ' Ana@PetzIn.com ',
        password: 'senha-segura',
      });

      expect(prisma.user.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: {
            name: 'Ana Souza',
            email: 'ana@petzin.com',
            passwordHash: 'hashed:senha-segura',
          },
        }),
      );
      expect(result).toEqual({
        accessToken: 'token-signed-with-access-secret',
        refreshToken: 'token-signed-with-refresh-secret',
        user: { id: 'user-1', name: 'Ana Souza', email: 'ana@petzin.com' },
      });
    });

    it('recusa e-mail já cadastrado com 409', async () => {
      const { service, prisma } = setup();
      prisma.user.findUnique.mockResolvedValue({ id: 'user-1' });

      await expect(
        service.register({
          name: 'Ana',
          email: 'ana@petzin.com',
          password: 'senha-segura',
        }),
      ).rejects.toBeInstanceOf(StateConflictException);
      expect(prisma.user.create).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('autentica com e-mail em qualquer caixa e senha correta', async () => {
      const { service, prisma } = setup();
      prisma.user.findUnique.mockResolvedValue(storedUser);

      const result = await service.login({
        email: 'ANA@petzin.com',
        password: 'senha-segura',
      });

      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'ana@petzin.com' },
      });
      expect(result.user).toEqual({
        id: 'user-1',
        name: 'Ana Souza',
        email: 'ana@petzin.com',
      });
    });

    it.each([
      ['senha errada', storedUser, 'senha-errada'],
      ['usuário inexistente', null, 'senha-segura'],
    ])('responde 401 genérico para %s', async (_case, user, password) => {
      const { service, prisma } = setup();
      prisma.user.findUnique.mockResolvedValue(user);

      await expect(
        service.login({ email: 'ana@petzin.com', password }),
      ).rejects.toThrow(new UnauthorizedException('Credenciais inválidas.'));
    });
  });

  describe('refreshTokens', () => {
    it('emite um novo par de tokens para refresh token válido', async () => {
      const { service, prisma, jwt } = setup();
      jwt.verifyAsync.mockResolvedValue({
        sub: 'user-1',
        email: 'ana@petzin.com',
      });
      prisma.user.findUnique.mockResolvedValue({
        id: 'user-1',
        name: 'Ana Souza',
        email: 'ana@petzin.com',
      });

      const result = await service.refreshTokens({ refreshToken: 'valid' });

      expect(jwt.verifyAsync).toHaveBeenCalledWith('valid', {
        secret: 'refresh-secret',
      });
      expect(result.accessToken).toBe('token-signed-with-access-secret');
    });

    it('responde 401 para token inválido', async () => {
      const { service, jwt } = setup();
      jwt.verifyAsync.mockRejectedValue(new Error('jwt malformed'));

      await expect(
        service.refreshTokens({ refreshToken: 'invalid' }),
      ).rejects.toThrow(new UnauthorizedException('Refresh token inválido.'));
    });

    it('responde 401 quando o usuário do token não existe mais', async () => {
      const { service, prisma, jwt } = setup();
      jwt.verifyAsync.mockResolvedValue({ sub: 'deleted', email: 'x@y.com' });
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(
        service.refreshTokens({ refreshToken: 'valid' }),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });
  });
});
