import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE, sessionCookieAttrs } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const res = NextResponse.json({ ok: true });
  const attrs = sessionCookieAttrs(req);
  res.cookies.set(SESSION_COOKIE, '', { httpOnly: true, path: '/', maxAge: 0, sameSite: attrs.sameSite, secure: attrs.secure, partitioned: attrs.partitioned });
  return res;
}
