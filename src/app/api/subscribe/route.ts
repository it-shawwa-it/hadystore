import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/store';
import * as schema from '@/db/schema';
import { rateLimit, clientIp } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!rateLimit(`subscribe:${clientIp(req)}`, 10, 3600000))
    return NextResponse.json({ ok: false, error: 'محاولات كثيرة — حاول لاحقاً' }, { status: 429 });
  const body = await req.json().catch(() => ({}));
  const email = String(body.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return NextResponse.json({ ok: false, error: 'البريد الإلكتروني غير صحيح' });
  const d = await db();
  await d.insert(schema.subscribers).values({ email }).onConflictDoNothing();
  return NextResponse.json({ ok: true });
}
