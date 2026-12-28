import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'crypto';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/store';
import * as schema from '@/db/schema';
import { hashPassword } from '@/lib/auth';
import { rateLimit, clientIp } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!rateLimit(`reset:${clientIp(req)}`, 10, 600000))
    return NextResponse.json({ error: 'محاولات كثيرة — انتظر قليلاً ثم حاول مرة أخرى' }, { status: 429 });
  const body = await req.json().catch(() => ({}));
  const token = String(body.token || '');
  const newPassword = String(body.newPassword || '');
  if (!token) return NextResponse.json({ error: 'الرابط غير صالح أو منتهٍ — اطلب رابطاً جديداً من مدير اللوحة' }, { status: 400 });
  if (newPassword.length < 8) return NextResponse.json({ error: 'كلمة المرور يجب أن تكون 8 أحرف على الأقل' }, { status: 400 });

  const tokenHash = createHash('sha256').update(token).digest('hex');
  const d = await db();
  const rows = await d.select().from(schema.passwordResetTokens).where(eq(schema.passwordResetTokens.tokenHash, tokenHash)).limit(1);
  if (!rows.length || rows[0].usedAt || new Date(rows[0].expiresAt) < new Date())
    return NextResponse.json({ error: 'الرابط غير صالح أو منتهٍ — اطلب رابطاً جديداً من مدير اللوحة' }, { status: 400 });

  const row = rows[0];
  await d.update(schema.admins).set({ passwordHash: hashPassword(newPassword) }).where(eq(schema.admins.id, row.adminId));
  await d.update(schema.passwordResetTokens).set({ usedAt: new Date() }).where(eq(schema.passwordResetTokens.id, row.id));
  await d.delete(schema.passwordResetTokens).where(eq(schema.passwordResetTokens.adminId, row.adminId));
  return NextResponse.json({ ok: true });
}
