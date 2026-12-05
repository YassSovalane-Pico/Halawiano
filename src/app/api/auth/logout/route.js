import { NextResponse } from 'next/server';
import { clearAuthCookie } from '@/lib/auth';
import { verifySameOrigin } from '@/lib/security';

export async function POST(request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const response = NextResponse.json({ ok: true });
  return clearAuthCookie(response);
}
