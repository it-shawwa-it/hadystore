import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/store';
import * as schema from '@/db/schema';
import { ORDER_STATUSES } from '@/lib/data';

export const dynamic = 'force-dynamic';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const status = String(body.status || '');
  if (!ORDER_STATUSES.some((s) => s.value === status))
    return NextResponse.json({ error: 'حالة غير صحيحة' }, { status: 400 });
  const d = await db();
  const [o] = await d
    .update(schema.orders)
    .set({ status: status as any, updatedAt: new Date() })
    .where(eq(schema.orders.id, Number(id)))
    .returning();
  if (!o) return NextResponse.json({ error: 'الطلب غير موجود' }, { status: 404 });
  return NextResponse.json({ ok: true, order: o });
}
