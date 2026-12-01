import { NextResponse } from 'next/server';
import { MEMBER_COOKIE_NAME } from '@/lib/member-auth';

export async function POST() {
  const response = NextResponse.json({ success: true });
  response.cookies.set(MEMBER_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  return response;
}
