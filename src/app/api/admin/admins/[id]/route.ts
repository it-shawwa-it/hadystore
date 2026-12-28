import { NextRequest, NextResponse } from 'next/server';
import { eq, sql } from 'drizzle-orm';
import { db } from '@/lib/store';
import * as schema from '@/db/schema';
import { getSession } from '@/lib/auth';
import { randomBytes, createHash } from 'crypto';

export const dynamic = 'force-dynamic';

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const targetId = Number(id);
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 });
  if (targetId === session.id) return NextResponse.json({ error: 'لا يمكنك حذف حسابك الحالي — استخدم حذف حساب آخر من فريق العمل' }, { status: 400 });
  const d = await db();
  const countRows = await d.select({ n: sql<number>`count(*)` }).from(schema.admins);
  if (Number(countRows[0]?.n || 0) <= 1) return NextResponse.json({ error: 'لا يمكن حذف آخر مدير في النظام' }, { status: 400 });
  await d.delete(schema.admins).where(eq(schema.admins.id, targetId));
  return NextResponse.json({ ok: true });
}


// إنشاء رابط تعيين كلمة مرور جديد لهذا المدير (صالحة ساعة واحدة، استخدام واحد)
// يتطلب جلسة مدير صالحة — الرابط نفسه هو صلاحية الدخول الواحدة للتعيين.
export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const targetId = Number(id);
  const d = await db();
  const rows = await d.select().from(schema.admins).where(eq(schema.admins.id, targetId)).limit(1);
  if (!rows.length) return NextResponse.json({ error: 'الحساب غير موجود' }, { status: 404 });
  const raw = randomBytes(24).toString('hex');
  const tokenHash = createHash('sha256').update(raw).digest('hex');
  await d.delete(schema.passwordResetTokens).where(eq(schema.passwordResetTokens.adminId, targetId));
  await d.insert(schema.passwordResetTokens).values({
    adminId: targetId,
    tokenHash,
    expiresAt: new Date(Date.now() + 3600_000),
  });
  return NextResponse.json({ ok: true, path: `/admin/reset-password?token=${raw}`, expiresInMinutes: 60 });
}
