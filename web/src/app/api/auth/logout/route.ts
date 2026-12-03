import { NextResponse } from 'next/server';
import { clearSessionCookies } from '@/server/session';

export function POST() {
  const response = new NextResponse(null, { status: 204 });
  clearSessionCookies(response);
  return response;
}
