import { money } from './format';

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '');
}

export function whatsappLink(number: string, message: string): string {
  const n = number.replace(/[^\d]/g, '');
  return `https://wa.me/${n}?text=${encodeURIComponent(message)}`;
}

export function productInquiryMessage(
  product: { name: string; slug: string; price: number },
  template?: string | null,
): string {
  const url = siteUrl() ? `${siteUrl()}/products/${product.slug}` : `/products/${product.slug}`;
  const tpl =
    template && template.trim()
      ? template
      : 'مرحباً الهادي ستور، أريد الاستفسار عن هذا المنتج:\nالمنتج: {name}\nالسعر: {price}\nرابط المنتج: {link}';
  return tpl
    .replaceAll('{name}', product.name)
    .replaceAll('{price}', money(product.price))
    .replaceAll('{link}', url);
}

export function orderMessage(order: {
  orderNumber: string;
  customerName: string;
  phone: string;
  governorate: string;
  address: string;
  notes?: string | null;
  items: { productName: string; quantity: number; price: number; size?: string | null; color?: string | null }[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  paymentMethod: string;
  couponCode?: string | null;
  senderPhone?: string | null;
  note?: string | null;
}): string {
  const lines = [
    `طلب جديد من متجر الهادي ستور`,
    `رقم الطلب: ${order.orderNumber}`,
    `——————————`,
    `الاسم: ${order.customerName}`,
    `الهاتف: ${order.phone}`,
    `المحافظة: ${order.governorate}`,
    `العنوان: ${order.address}`,
  ];
  if (order.notes) lines.push(`ملاحظات: ${order.notes}`);
  lines.push(`——————————`, `المنتجات:`);
  for (const it of order.items) {
    const opts = [it.size, it.color].filter(Boolean).join(' / ');
    lines.push(`• ${it.productName}${opts ? ` (${opts})` : ''} × ${it.quantity} = ${money(it.price * it.quantity)}`);
  }
  lines.push(
    `——————————`,
    `المجموع الفرعي: ${money(order.subtotal)}`,
  );
  if (order.discount > 0) lines.push(`الخصم${order.couponCode ? ` (${order.couponCode})` : ''}: -${money(order.discount)}`);
  lines.push(`الشحن: ${money(order.shipping)}`, `الإجمالي: ${money(order.total)}`);
  lines.push(`طريقة الدفع: ${order.paymentMethod === 'vodafone' ? 'فودافون كاش' : 'الدفع عند الاستلام'}`);
  if (order.senderPhone) lines.push(`رقم المحوّل (فودافون كاش): ${order.senderPhone}`);
  if (order.note && order.note.trim()) lines.push(`——————————`, order.note.trim());
  return lines.join('\n');
}
