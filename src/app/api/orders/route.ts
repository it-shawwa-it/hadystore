import { NextRequest, NextResponse } from 'next/server';
import { createOrder } from '@/lib/orders';
import { getSettings } from '@/lib/store';
import { orderMessage, whatsappLink } from '@/lib/whatsapp';
import { rateLimit, clientIp } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!rateLimit(`order:${clientIp(req)}`, 15, 600000))
    return NextResponse.json({ ok: false, error: 'طلبات كثيرة في وقت قصير — انتظر قليلاً ثم حاول مرة أخرى' }, { status: 429 });
  const body = await req.json().catch(() => ({}));
  const result = await createOrder({
    customerName: String(body.customerName || ''),
    phone: String(body.phone || ''),
    governorate: String(body.governorate || ''),
    address: String(body.address || ''),
    notes: String(body.notes || ''),
    paymentMethod: body.paymentMethod === 'vodafone' ? 'vodafone' : 'cod',
    senderPhone: body.senderPhone ? String(body.senderPhone) : undefined,
    couponCode: body.couponCode ? String(body.couponCode) : undefined,
    receiptBase64: body.receiptBase64 ? String(body.receiptBase64) : undefined,
    receiptMime: body.receiptMime ? String(body.receiptMime) : undefined,
    items: Array.isArray(body.items) ? body.items : [],
  });
  if (!result.ok) return NextResponse.json({ ok: false, error: result.error }, { status: 400 });

  const settings = await getSettings();
  const msg = orderMessage({
    orderNumber: result.order.orderNumber,
    customerName: result.order.customerName,
    phone: result.order.phone,
    governorate: result.order.governorate,
    address: result.order.address,
    notes: result.order.notes,
    items: result.items,
    subtotal: result.order.subtotal,
    discount: result.order.discount,
    shipping: result.order.shipping,
    total: result.order.total,
    paymentMethod: result.order.paymentMethod,
    couponCode: result.order.couponCode,
    senderPhone: result.order.senderPhone,
    note: settings.order_whatsapp_note || null,
  });
  const whatsapp = settings.whatsapp_number ? whatsappLink(settings.whatsapp_number, msg) : null;
  return NextResponse.json({ ok: true, orderNumber: result.order.orderNumber, whatsapp });
}
