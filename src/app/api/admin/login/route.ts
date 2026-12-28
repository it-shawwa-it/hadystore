import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/store';
import * as schema from '@/db/schema';
import { verifyPassword, signSession, SESSION_COOKIE, sessionCookieAttrs } from '@/lib/auth';
import { rateLimit, clientIp } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!rateLimit(`login:${clientIp(req)}`, 10, 60000))
    return NextResponse.json({ error: 'محاولات دخول كثيرة — انتظر دقيقة ثم حاول مرة أخرى' }, { status: 429 });
  const body = await req.json().catch(() => ({}));
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  if (!email || !password) return NextResponse.json({ error: 'أدخل البريد الإلكتروني وكلمة المرور' }, { status: 400 });
  const d = await db();
  const rows = await d.select().from(schema.admins).where(eq(schema.admins.email, email)).limit(1);
  if (!rows.length || !verifyPassword(password, rows[0].passwordHash))
    return NextResponse.json({ error: 'بيانات الدخول غير صحيحة' }, { status: 401 });
  const token = await signSession({ id: rows[0].id, email: rows[0].email });
  const res = NextResponse.json({ ok: true, token });
  const attrs = sessionCookieAttrs(req);
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: attrs.sameSite,
    secure: attrs.secure,
    partitioned: attrs.partitioned,
    path: '/',
    maxAge: 7 * 24 * 60 * 60,
  });
  return res;
}
