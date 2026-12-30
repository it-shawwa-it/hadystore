import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/store';
import * as schema from '@/db/schema';
import { isEgyptianPhone, normalizePhone } from '@/lib/format';
import { rateLimit, clientIp } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

/** إرسال تقييم منتج من العميل — يظهر بعد اعتماد الإدارة */
export async function POST(req: NextRequest) {
  if (!rateLimit(`review:${clientIp(req)}`, 5, 600000))
    return NextResponse.json({ error: 'أرسلت تقييمات كثيرة — انتظر قليلاً ثم حاول مرة أخرى' }, { status: 429 });
  const body = await req.json().catch(() => ({}));
  const productId = Number(body.productId);
  const name = String(body.name || '').trim();
  const phone = String(body.phone || '').trim();
  const rating = Number(body.rating);
  const text = String(body.text || '').trim();
  if (!productId) return NextResponse.json({ error: 'المنتج غير صحيح' }, { status: 400 });
  if (name.length < 2) return NextResponse.json({ error: 'اكتب اسمك' }, { status: 400 });
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return NextResponse.json({ error: 'اختر عدد النجوم من 1 إلى 5' }, { status: 400 });
  if (text.length < 3) return NextResponse.json({ error: 'اكتب رأيك في المنتج (3 أحرف على الأقل)' }, { status: 400 });
  if (text.length > 800) return NextResponse.json({ error: 'الرأي طويل جداً' }, { status: 400 });
  if (phone && !isEgyptianPhone(phone)) return NextResponse.json({ error: 'رقم الهاتف غير صحيح' }, { status: 400 });

  const d = await db();
  const products = await d.select({ id: schema.products.id }).from(schema.products).where(eq(schema.products.id, productId)).limit(1);
  if (!products.length) return NextResponse.json({ error: 'المنتج غير موجود' }, { status: 404 });
  await d.insert(schema.productReviews).values({
    productId,
    name: name.slice(0, 80),
    phone: phone ? normalizePhone(phone) : null,
    rating,
    text,
    isApproved: false,
  });
  return NextResponse.json({ ok: true, pending: true });
}
