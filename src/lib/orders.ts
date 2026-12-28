import { eq, sql, and, gte, inArray } from 'drizzle-orm';
import * as schema from '@/db/schema';
import { db, getSettings, getShipping, validateCoupon } from './store';
import { saveReceipt, deleteMediaById } from './storage';
import { isEgyptianPhone, normalizePhone } from './format';

export type CartItemInput = {
  productId: number;
  quantity: number;
  size?: string;
  color?: string;
};

export async function createOrder(input: {
  customerName: string;
  phone: string;
  governorate: string;
  address: string;
  notes?: string;
  paymentMethod: 'cod' | 'vodafone';
  senderPhone?: string;
  couponCode?: string;
  receiptBase64?: string;
  receiptMime?: string;
  items: CartItemInput[];
}) {
  const phone = normalizePhone(input.phone);
  if (!input.customerName.trim()) return { ok: false as const, error: 'من فضلك أدخل الاسم الكامل' };
  if (!isEgyptianPhone(phone)) return { ok: false as const, error: 'رقم الهاتف غير صحيح — يجب أن يكون رقماً مصرياً يبدأ بـ 01' };
  if (!input.governorate) return { ok: false as const, error: 'من فضلك اختر المحافظة' };
  if (!input.address.trim()) return { ok: false as const, error: 'من فضلك أدخل العنوان بالتفصيل' };
  if (!input.items.length) return { ok: false as const, error: 'السلة فارغة' };

  const settings = await getSettings();
  if (input.paymentMethod === 'cod' && settings.enable_cod === '0')
    return { ok: false as const, error: 'الدفع عند الاستلام غير متاح حالياً — اختر فودافون كاش' };
  if (input.paymentMethod === 'vodafone') {
    if (settings.enable_vodafone === '0')
      return { ok: false as const, error: 'الدفع بفودافون كاش غير متاح حالياً — اختر الدفع عند الاستلام' };
    if (!input.senderPhone || !isEgyptianPhone(normalizePhone(input.senderPhone)))
      return { ok: false as const, error: 'من فضلك أدخل رقم الهاتف المحوّل منه بشكل صحيح' };
    if (!input.receiptBase64) return { ok: false as const, error: 'من فضلك ارفع صورة إيصال التحويل' };
  }

  const d = await db();

  // التحقق من المنتجات والمخزون والأسعار من قاعدة البيانات (لا نثق بأسعار العميل)
  const ids = input.items.map((i) => i.productId);
  const products = await d.select().from(schema.products).where(inArray(schema.products.id, ids));
  const byId = new Map<number, any>(products.map((p: any) => [p.id, p]));
  let subtotal = 0;
  const pricedItems: { product: any; quantity: number; size?: string; color?: string }[] = [];
  for (const item of input.items) {
    const p = byId.get(item.productId);
    if (!p || !p.isActive) return { ok: false as const, error: 'أحد المنتجات غير متاح حالياً' };
    if (item.quantity < 1) return { ok: false as const, error: 'الكمية غير صحيحة' };
    if (p.stock < item.quantity)
      return { ok: false as const, error: `الكمية المتاحة من "${p.name}" هي ${p.stock} فقط` };
    subtotal += p.price * item.quantity;
    pricedItems.push({ product: p, quantity: item.quantity, size: item.size, color: item.color });
  }

  let discount = 0;
  let couponRow: any = null;
  if (input.couponCode) {
    const v = await validateCoupon(input.couponCode, subtotal);
    if (!v.ok) return { ok: false as const, error: v.error };
    discount = v.discount;
    couponRow = v.coupon;
  }

  const freeThreshold = Number(settings.free_shipping_threshold || 0);
  const shipping = freeThreshold > 0 && subtotal - discount >= freeThreshold ? 0 : await getShipping(input.governorate);
  const total = subtotal - discount + shipping;

  // خصم مخزون ذرّي: UPDATE مشروط بتوفر الكمية — حماية كاملة من البيع الزائد
  // مع التراجع (rollback) عن أي خصومات سابقة عند فشل أي منتج.
  const decremented: { id: number; qty: number }[] = [];
  const rollbackStock = async () => {
    for (const dec of decremented) {
      try {
        await d
          .update(schema.products)
          .set({ stock: sql`${schema.products.stock} + ${dec.qty}`, updatedAt: new Date() })
          .where(eq(schema.products.id, dec.id));
      } catch {}
    }
  };
  for (const pi of pricedItems) {
    const updated = await d
      .update(schema.products)
      .set({ stock: sql`${schema.products.stock} - ${pi.quantity}`, updatedAt: new Date() })
      .where(and(eq(schema.products.id, pi.product.id), gte(schema.products.stock, pi.quantity)))
      .returning({ id: schema.products.id });
    if (!updated.length) {
      await rollbackStock();
      return { ok: false as const, error: `الكمية المتاحة من "${pi.product.name}" لا تكفي حالياً` };
    }
    decremented.push({ id: pi.product.id, qty: pi.quantity });
  }

  let receiptMediaId: number | null = null;
  try {
    if (input.receiptBase64 && input.receiptMime) {
      receiptMediaId = await saveReceipt(d, input.receiptBase64, input.receiptMime);
    }
  } catch {
    await rollbackStock();
    return { ok: false as const, error: 'تعذّر حفظ صورة الإيصال — حاول مرة أخرى' };
  }

  // رقم طلب فريد مع إعادة محاولة عند التصادم
  let orderNumber = '';
  for (let attempt = 0; attempt < 5 && !orderNumber; attempt++) {
    const candidate = 'HS-' + String(Date.now()).slice(-6) + String(Math.floor(10 + Math.random() * 90));
    const exists = await d.select({ id: schema.orders.id }).from(schema.orders).where(eq(schema.orders.orderNumber, candidate)).limit(1);
    if (!exists.length) orderNumber = candidate;
  }
  if (!orderNumber) orderNumber = 'HS-' + String(Date.now()) + String(Math.floor(Math.random() * 9000 + 1000));

  let order: any = null;
  try {
    [order] = await d
      .insert(schema.orders)
      .values({
        orderNumber,
        customerName: input.customerName.trim(),
        phone,
        governorate: input.governorate,
        address: input.address.trim(),
        notes: input.notes?.trim() || '',
        subtotal,
        discount,
        shipping,
        total,
        paymentMethod: input.paymentMethod,
        senderPhone: input.senderPhone ? normalizePhone(input.senderPhone) : null,
        receiptMediaId,
        couponCode: couponRow ? couponRow.code : null,
        status: 'new',
      })
      .returning();
  } catch {
    await rollbackStock();
    if (receiptMediaId) await deleteMediaById(d, receiptMediaId);
    return { ok: false as const, error: 'حدث خطأ أثناء حفظ الطلب — حاول مرة أخرى' };
  }

  try {
    await d.insert(schema.orderItems).values(
      pricedItems.map((pi) => ({
        orderId: order.id,
        productId: pi.product.id,
        productName: pi.product.name,
        price: pi.product.price,
        quantity: pi.quantity,
        size: pi.size || null,
        color: pi.color || null,
      })),
    );
  } catch {
    try { await d.delete(schema.orders).where(eq(schema.orders.id, order.id)); } catch {}
    await rollbackStock();
    if (receiptMediaId) await deleteMediaById(d, receiptMediaId);
    return { ok: false as const, error: 'حدث خطأ أثناء حفظ الطلب — حاول مرة أخرى' };
  }

  if (couponRow) {
    try {
      await d
        .update(schema.coupons)
        .set({ usedCount: sql`${schema.coupons.usedCount} + 1` })
        .where(eq(schema.coupons.id, couponRow.id));
    } catch {}
  }

  const items = await d.select().from(schema.orderItems).where(eq(schema.orderItems.orderId, order.id));
  return { ok: true as const, order, items };
}
