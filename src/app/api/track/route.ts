import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/store';
import * as schema from '@/db/schema';
import { normalizePhone } from '@/lib/format';
import { rateLimit, clientIp } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!rateLimit(`track:${clientIp(req)}`, 30, 60000))
    return NextResponse.json({ ok: false, error: 'محاولات بحث كثيرة — انتظر دقيقة ثم حاول مرة أخرى' }, { status: 429 });
  const body = await req.json().catch(() => ({}));
  const orderNumber = String(body.orderNumber || '').trim().toUpperCase();
  const phone = normalizePhone(String(body.phone || ''));
  if (!orderNumber || !phone) return NextResponse.json({ ok: false, error: 'أدخل رقم الطلب ورقم الهاتف' });
  const d = await db();
  const rows = await d.select().from(schema.orders).where(eq(schema.orders.orderNumber, orderNumber)).limit(1);
  if (!rows.length || rows[0].phone !== phone)
    return NextResponse.json({ ok: false, error: 'لم يتم العثور على طلب بهذه البيانات' });
  const o = rows[0];
  const items = await d.select().from(schema.orderItems).where(eq(schema.orderItems.orderId, o.id));
  return NextResponse.json({ ok: true, order: o, items });
}
