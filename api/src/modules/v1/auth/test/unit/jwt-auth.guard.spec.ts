import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { JwtAuthGuard } from '@/modules/v1/auth/guards/jwt-auth.guard';

function createContext(): ExecutionContext {
  return {
    getHandler: () => () => undefined,
    getClass: () => class {},
  } as unknown as ExecutionContext;
}

describe('JwtAuthGuard', () => {
  const reflector = new Reflector();
  const guard = new JwtAuthGuard(reflector);

  afterEach(() => jest.restoreAllMocks());

  it('libera rotas marcadas com @Public() sem validar o token', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(true);
    const passportCheck = jest.spyOn(
      AuthGuard('jwt').prototype as { canActivate: () => boolean },
      'canActivate',
    );

    expect(guard.canActivate(createContext())).toBe(true);
    expect(passportCheck).not.toHaveBeenCalled();
  });

  it('delega ao Passport (JWT) nas rotas privadas', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(undefined);
    const passportCheck = jest
      .spyOn(
        Object.getPrototypeOf(JwtAuthGuard.prototype) as {
          canActivate: () => boolean;
        },
        'canActivate',
      )
      .mockReturnValue(false);

    expect(guard.canActivate(createContext())).toBe(false);
    expect(passportCheck).toHaveBeenCalled();
  });
});
