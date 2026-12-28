import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/store';
import * as schema from '@/db/schema';
import { getSession, verifyPassword, hashPassword } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const current = String(body.currentPassword || '');
  const next = String(body.newPassword || '');
  if (next.length < 8) return NextResponse.json({ error: 'كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل' }, { status: 400 });
  const d = await db();
  const rows = await d.select().from(schema.admins).where(eq(schema.admins.id, session.id)).limit(1);
  if (!rows.length || !verifyPassword(current, rows[0].passwordHash))
    return NextResponse.json({ error: 'كلمة المرور الحالية غير صحيحة' }, { status: 400 });
  await d.update(schema.admins).set({ passwordHash: hashPassword(next) }).where(eq(schema.admins.id, session.id));
  return NextResponse.json({ ok: true });
}
