import { NextRequest, NextResponse } from 'next/server';
import { validateCoupon } from '@/lib/store';
import { rateLimit, clientIp } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!rateLimit(`coupon:${clientIp(req)}`, 30, 60000))
    return NextResponse.json({ ok: false, error: 'محاولات كثيرة — انتظر دقيقة ثم حاول مرة أخرى' }, { status: 429 });
  const body = await req.json().catch(() => ({}));
  const code = String(body.code || '');
  const subtotal = Number(body.subtotal || 0);
  if (!code) return NextResponse.json({ ok: false, error: 'أدخل كود الخصم' });
  const v = await validateCoupon(code, subtotal);
  if (!v.ok) return NextResponse.json({ ok: false, error: v.error });
  return NextResponse.json({ ok: true, discount: v.discount, code: v.coupon.code });
}
