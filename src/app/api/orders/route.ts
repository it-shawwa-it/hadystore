import { NextRequest, NextResponse } from 'next/server';
import { createOrder } from '@/lib/orders';
import { getSettings } from '@/lib/store';
import { orderMessage, whatsappLink } from '@/lib/whatsapp';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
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
  });
  const whatsapp = settings.whatsapp_number ? whatsappLink(settings.whatsapp_number, msg) : null;
  return NextResponse.json({ ok: true, orderNumber: result.order.orderNumber, whatsapp });
}
