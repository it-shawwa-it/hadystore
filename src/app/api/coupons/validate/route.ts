import { NextRequest, NextResponse } from 'next/server';
import { validateCoupon } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const code = String(body.code || '');
  const subtotal = Number(body.subtotal || 0);
  if (!code) return NextResponse.json({ ok: false, error: 'أدخل كود الخصم' });
  const v = await validateCoupon(code, subtotal);
  if (!v.ok) return NextResponse.json({ ok: false, error: v.error });
  return NextResponse.json({ ok: true, discount: v.discount, code: v.coupon.code });
}
