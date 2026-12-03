import 'server-only';
import { NextResponse, type NextRequest } from 'next/server';
import {
  apiUnavailableResponse,
  fetchApi,
  relayResponse,
} from '@/server/api-upstream';
import { setSessionCookies, type SessionTokens } from '@/server/session';

type AuthResponse = SessionTokens & { user: unknown };

export function createSessionRoute(apiPath: string) {
  return async function POST(request: NextRequest) {
    let upstream: Response;
    try {
      upstream = await fetchApi(apiPath, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: await request.text(),
      });
    } catch {
      return apiUnavailableResponse(request.nextUrl.pathname);
    }

    if (!upstream.ok) return relayResponse(upstream);

    const { accessToken, refreshToken, user } =
      (await upstream.json()) as AuthResponse;
    const response = NextResponse.json({ user }, { status: upstream.status });
    setSessionCookies(request, response, { accessToken, refreshToken });
    return response;
  };
}
