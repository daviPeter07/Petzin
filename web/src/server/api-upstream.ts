import 'server-only';
import { NextResponse } from 'next/server';
import { getEnv } from '@/server/env';
import type { ApiErrorBody } from '@/schemas/base';

export function fetchApi(
  path: string,
  init: RequestInit & { accessToken?: string } = {},
) {
  const { accessToken, headers, ...rest } = init;
  const requestHeaders = new Headers(headers);
  if (accessToken) {
    requestHeaders.set('Authorization', `Bearer ${accessToken}`);
  }

  return fetch(`${getEnv().API_URL}${path}`, {
    ...rest,
    headers: requestHeaders,
    cache: 'no-store',
  });
}

export function apiUnavailableResponse(path: string) {
  const body: ApiErrorBody = {
    statusCode: 503,
    code: 'API_UNAVAILABLE',
    message: 'Não foi possível conectar à API. Tente novamente em instantes.',
    path,
    timestamp: new Date().toISOString(),
  };
  return NextResponse.json(body, { status: 503 });
}

export async function relayResponse(upstream: Response) {
  const body = await upstream.text();
  return new NextResponse(body || null, {
    status: upstream.status,
    headers: {
      'Content-Type':
        upstream.headers.get('Content-Type') ?? 'application/json',
    },
  });
}
