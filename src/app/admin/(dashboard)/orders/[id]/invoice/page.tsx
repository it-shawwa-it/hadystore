import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getSession, verifySessionToken } from '../../../../../../lib/auth';
import { eq } from 'drizzle-orm';
import { db, getSettings } from '../../../../../../lib/store';
import * as schema from '../../../../../../db/schema';
import { money, formatDate } from '../../../../../../lib/format';
import { ORDER_STATUSES } from '../../../../../../lib/data';
import { receiptAccessUrl } from '../../../../../../lib/storage';
import Logo from '../../../../../../components/Logo';
import PrintButton from './PrintButton';

export const dynamic = 'force-dynamic';

export default async function InvoicePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ t?: string }>;
}) {
  const { id } = await params;
  const { t } = await searchParams;
  let session = await getSession();
  if (!session && t) session = await verifySessionToken(t);
  if (!session) redirect(`/admin/login?next=${encodeURIComponent(`/admin/orders/${id}/invoice`)}`);
  const d = await db();
  const rows = await d.select().from(schema.orders).where(eq(schema.orders.id, Number(id))).limit(1);
  if (!rows.length) notFound();
  const o = rows[0];
  const items = await d.select().from(schema.orderItems).where(eq(schema.orderItems.orderId, o.id));
  const settings = await getSettings();
  let receiptUrl: string | null = null;
  if (o.receiptMediaId) {
    const mediaRows = await d.select().from(schema.media).where(eq(schema.media.id, o.receiptMediaId)).limit(1);
    if (mediaRows.length) receiptUrl = await receiptAccessUrl(mediaRows[0]);
  }
  const statusLabel = ORDER_STATUSES.find((s) => s.value === o.status)?.label || o.status;

  return (
    <div>
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }} className="no-print">
        <PrintButton />
        <Link href="/admin/orders" className="btn btn-ghost">رجوع للطلبات</Link>
        <a className="btn btn-whatsapp" href={`https://wa.me/${String(o.phone).replace(/[^\d]/g, '').replace(/^0/, '20')}`} target="_blank" rel="noreferrer">
          مراسلة العميل واتساب
        </a>
      </div>

      <div className="form-card" style={{ maxWidth: 820 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16, borderBottom: '2px solid var(--border)', paddingBottom: 16 }}>
          <Logo settings={settings} size={52} />
          <div style={{ textAlign: 'end' }}>
            <h2 style={{ fontSize: '1.3rem' }}>فاتورة طلب</h2>
            <p style={{ color: 'var(--muted)' }}><span dir="ltr">{o.orderNumber}</span></p>
            <p style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>{formatDate(o.createdAt)}</p>
          </div>
        </div>

        <div className="grid-2" style={{ marginTop: 16 }}>
          <div>
            <h4 style={{ marginBottom: 8 }}>بيانات العميل</h4>
            <p><strong>الاسم:</strong> {o.customerName}</p>
            <p><strong>الهاتف:</strong> {o.phone}</p>
            <p><strong>المحافظة:</strong> {o.governorate}</p>
            <p><strong>العنوان:</strong> {o.address}</p>
            {o.notes && <p><strong>ملاحظات:</strong> {o.notes}</p>}
          </div>
          <div>
            <h4 style={{ marginBottom: 8 }}>تفاصيل الطلب</h4>
            <p><strong>حالة الطلب:</strong> <span className={`status-pill status-${o.status}`}>{statusLabel}</span></p>
            <p><strong>طريقة الدفع:</strong> {o.paymentMethod === 'vodafone' ? 'فودافون كاش' : 'الدفع عند الاستلام'}</p>
            {o.senderPhone && <p><strong>رقم المحوّل منه:</strong> {o.senderPhone}</p>}
            {o.couponCode && <p><strong>كود الخصم:</strong> <span dir="ltr">{o.couponCode}</span></p>}
          </div>
        </div>

        <div className="table-wrap" style={{ marginTop: 20 }}>
          <table className="admin-table" style={{ minWidth: 420 }}>
            <thead><tr><th>المنتج</th><th>السعر</th><th>الكمية</th><th>الإجمالي</th></tr></thead>
            <tbody>
              {items.map((it: any) => (
                <tr key={it.id}>
                  <td>{it.productName}{it.size || it.color ? ` (${[it.size, it.color].filter(Boolean).join(' / ')})` : ''}</td>
                  <td>{money(it.price)}</td>
                  <td>{it.quantity}</td>
                  <td><strong>{money(it.price * it.quantity)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ maxWidth: 340, marginInlineStart: 'auto', marginTop: 16 }}>
          <div className="summary-row"><span>المجموع الفرعي</span><span>{money(o.subtotal)}</span></div>
          {o.discount > 0 && <div className="summary-row"><span>الخصم</span><span>-{money(o.discount)}</span></div>}
          <div className="summary-row"><span>الشحن</span><span>{money(o.shipping)}</span></div>
          <div className="summary-row summary-total"><span>الإجمالي المستحق</span><span>{money(o.total)}</span></div>
        </div>

        {receiptUrl && o.paymentMethod === 'vodafone' && (
          <div style={{ marginTop: 20 }}>
            <h4 style={{ marginBottom: 8 }}>🧾 إيصال فودافون كاش</h4>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={receiptUrl} alt="إيصال التحويل" style={{ maxHeight: 260, borderRadius: 10, border: '1px solid var(--border)' }} />
          </div>
        )}

        <div style={{ borderTop: '1px solid var(--border)', marginTop: 24, paddingTop: 14, color: 'var(--muted)', fontSize: '0.88rem', textAlign: 'center' }}>
          <p>شكراً لتسوقك مع {settings.store_name || 'الهادي ستور'}</p>
          {settings.store_phone && <p>☎️ {settings.store_phone}</p>}
          {settings.store_address && <p>📍 {settings.store_address}</p>}
        </div>
      </div>
    </div>
  );
}
