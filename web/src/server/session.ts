import 'server-only';
import type { NextRequest, NextResponse } from 'next/server';
import { ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE } from '@/constants/session';

export type SessionTokens = {
  accessToken: string;
  refreshToken: string;
};

function secondsUntilExpiration(token: string): number | undefined {
  try {
    const payload = JSON.parse(
      Buffer.from(token.split('.')[1], 'base64url').toString(),
    ) as { exp?: number };
    if (!payload.exp) return undefined;
    return Math.max(payload.exp - Math.floor(Date.now() / 1000), 0);
  } catch {
    return undefined;
  }
}

function isHttps(request: NextRequest) {
  const forwardedProto = request.headers.get('x-forwarded-proto');
  return (
    (forwardedProto ?? request.nextUrl.protocol.replace(':', '')) === 'https'
  );
}

function cookieOptions(token: string, secure: boolean) {
  return {
    httpOnly: true,
    secure,
    sameSite: 'lax' as const,
    path: '/',
    maxAge: secondsUntilExpiration(token),
  };
}

export function setSessionCookies(
  request: NextRequest,
  response: NextResponse,
  { accessToken, refreshToken }: SessionTokens,
) {
  const secure = isHttps(request);
  response.cookies.set(
    ACCESS_TOKEN_COOKIE,
    accessToken,
    cookieOptions(accessToken, secure),
  );
  response.cookies.set(
    REFRESH_TOKEN_COOKIE,
    refreshToken,
    cookieOptions(refreshToken, secure),
  );
}

export function clearSessionCookies(response: NextResponse) {
  response.cookies.delete(ACCESS_TOKEN_COOKIE);
  response.cookies.delete(REFRESH_TOKEN_COOKIE);
}
