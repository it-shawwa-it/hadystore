import { NextRequest, NextResponse } from 'next/server';
import { eq, asc } from 'drizzle-orm';
import { db } from '@/lib/store';
import * as schema from '@/db/schema';
import { hashPassword } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const d = await db();
  const rows = await d
    .select({ id: schema.admins.id, email: schema.admins.email, createdAt: schema.admins.createdAt })
    .from(schema.admins)
    .orderBy(asc(schema.admins.id));
  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: 'البريد الإلكتروني غير صحيح' }, { status: 400 });
  if (password.length < 8) return NextResponse.json({ error: 'كلمة المرور يجب أن تكون 8 أحرف على الأقل' }, { status: 400 });
  const d = await db();
  const existing = await d.select().from(schema.admins).where(eq(schema.admins.email, email)).limit(1);
  if (existing.length) return NextResponse.json({ error: 'البريد مسجل من قبل' }, { status: 400 });
  const [a] = await d.insert(schema.admins).values({ email, passwordHash: hashPassword(password) }).returning({ id: schema.admins.id, email: schema.admins.email, createdAt: schema.admins.createdAt });
  return NextResponse.json({ ok: true, admin: a });
}
