import { NextRequest, NextResponse } from 'next/server';
import { eq, sql } from 'drizzle-orm';
import { db } from '@/lib/store';
import * as schema from '@/db/schema';
import { getSession } from '@/lib/auth';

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
