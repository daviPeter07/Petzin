import type { NextRequest } from 'next/server';
import { ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE } from '@/constants/session';
import {
  apiUnavailableResponse,
  fetchApi,
  relayResponse,
} from '@/server/api-upstream';
import {
  clearSessionCookies,
  setSessionCookies,
  type SessionTokens,
} from '@/server/session';

async function refreshSession(
  refreshToken: string,
): Promise<SessionTokens | null> {
  const response = await fetchApi('/auth/refresh', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });
  if (!response.ok) return null;
  const { accessToken, refreshToken: newRefreshToken } =
    (await response.json()) as SessionTokens;
  return { accessToken, refreshToken: newRefreshToken };
}

async function forward(
  request: NextRequest,
  { params }: RouteContext<'/api/[...path]'>,
) {
  const { path } = await params;
  const apiPath = `/${path.join('/')}${request.nextUrl.search}`;
  const hasBody = !['GET', 'HEAD'].includes(request.method);
  // Raw bytes, so uploads (multipart) pass through untouched along with their boundary.
  const body = hasBody ? await request.arrayBuffer() : undefined;
  const contentType = request.headers.get('Content-Type');
  const headers =
    hasBody && contentType ? { 'Content-Type': contentType } : undefined;

  const send = (accessToken?: string) =>
    fetchApi(apiPath, { method: request.method, headers, body, accessToken });

  try {
    const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
    const upstream = await send(accessToken);
    if (upstream.status !== 401) return relayResponse(upstream);

    // O access token vence antes do refresh; renova uma vez e repete a chamada.
    const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;
    const tokens = refreshToken ? await refreshSession(refreshToken) : null;
    if (!tokens) {
      const response = await relayResponse(upstream);
      clearSessionCookies(response);
      return response;
    }

    const response = await relayResponse(await send(tokens.accessToken));
    setSessionCookies(request, response, tokens);
    return response;
  } catch {
    return apiUnavailableResponse(request.nextUrl.pathname);
  }
}

export {
  forward as GET,
  forward as POST,
  forward as PUT,
  forward as PATCH,
  forward as DELETE,
};
