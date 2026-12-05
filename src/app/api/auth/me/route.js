import { NextResponse } from 'next/server';
import { getSessionUser, sanitizeUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getSessionUser();
    return NextResponse.json({ user: sanitizeUser(user) });
  } catch (error) {
    console.error('Me error:', error);
    return NextResponse.json({ user: null });
  }
}
