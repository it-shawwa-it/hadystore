'use client';

import { useEffect, useState } from 'react';
import { adminFetch } from '../../../../lib/adminApi';
import { useToast } from '../../../../lib/toast';
import { ORDER_STATUSES } from '../../../../lib/data';
import { money, formatDate } from '../../../../lib/format';

function customerWhatsApp(phone: string): string {
  let n = phone.replace(/[^\d]/g, '');
  if (n.startsWith('0')) n = '20' + n.slice(1);
  return `https://wa.me/${n}`;
}

export default function AdminOrdersPage() {
  const toast = useToast();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<any>(null);

  const load = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (status) params.set('status', status);
    if (search) params.set('search', search);
    try { setOrders(await adminFetch(`/api/admin/orders?${params.toString()}`)); }
    catch (e: any) { toast(e.message, 'error'); }
    setLoading(false);
  };

  useEffect(() => { load(); }, [status, search]);

  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get('status');
    if (s) setStatus(s);
  }, []);

  const exportCsv = () => {
    const esc = (v: any) => `"${String(v ?? '').replaceAll('"', '""')}"`;
    const head = ['رقم الطلب', 'الاسم', 'الهاتف', 'المحافظة', 'العنوان', 'المجموع الفرعي', 'الخصم', 'الشحن', 'الإجمالي', 'طريقة الدفع', 'الحالة', 'التاريخ'];
    const rows = orders.map((o: any) => [o.orderNumber, o.customerName, o.phone, o.governorate, o.address, o.subtotal, o.discount, o.shipping, o.total, o.paymentMethod === 'vodafone' ? 'فودافون كاش' : 'عند الاستلام', o.status, new Date(o.createdAt).toLocaleString('ar-EG')]);
    const csv = '\uFEFF' + [head, ...rows].map((r) => r.map(esc).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'orders.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  const updateStatus = async (id: number, value: string) => {
    try {
      await adminFetch(`/api/admin/orders/${id}`, { method: 'PUT', body: JSON.stringify({ status: value }) });
      toast('تم تحديث حالة الطلب');
      load();
      if (selected?.id === id) setSelected((s: any) => ({ ...s, status: value }));
    } catch (e: any) { toast(e.message, 'error'); }
  };

  const label = (v: string) => ORDER_STATUSES.find((s) => s.value === v)?.label || v;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <h1 style={{ margin: 0 }}>🧾 الطلبات</h1>
        <button className="btn btn-green" onClick={exportCsv} disabled={!orders.length}>📥 تصدير CSV</button>
      </div>
      <div className="filters">
        <div>
          <label>الحالة</label>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">كل الحالات</option>
            {ORDER_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
        <div>
          <label>بحث (رقم الطلب / الهاتف / الاسم)</label>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="ابحث..." />
        </div>
      </div>

      {loading ? <div className="skeleton" style={{ height: 300 }} /> : (
        <div className="table-wrap">
          <table className="admin-table">
            <thead><tr><th>رقم الطلب</th><th>العميل</th><th>المحافظة</th><th>الإجمالي</th><th>الدفع</th><th>الحالة</th><th>إجراءات</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><span dir="ltr" style={{ fontWeight: 700 }}>{o.orderNumber}</span><div style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>{formatDate(o.createdAt)}</div></td>
                  <td>{o.customerName}<div style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>{o.phone}</div></td>
                  <td>{o.governorate}</td>
                  <td><strong>{money(o.total)}</strong></td>
                  <td>{o.paymentMethod === 'vodafone' ? '📱 فودافون كاش' : '💵 عند الاستلام'}{o.receiptMediaId ? <div style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>يوجد إيصال</div> : ''}</td>
                  <td><span className={`status-pill status-${o.status}`}>{label(o.status)}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button className="btn btn-green btn-sm" onClick={() => setSelected(o)}>التفاصيل</button>
                      <a className="btn btn-ghost btn-sm" href={`/admin/orders/${o.id}/invoice`} target="_blank" rel="noreferrer">فاتورة</a>
                      <a className="btn btn-whatsapp btn-sm" href={customerWhatsApp(o.phone)} target="_blank" rel="noreferrer">واتساب العميل</a>
                    </div>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && <tr><td colSpan={7} className="text-center">لا توجد طلبات مطابقة</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>تفاصيل الطلب <span dir="ltr">{selected.orderNumber}</span></h3>
            <p><strong>الاسم:</strong> {selected.customerName}</p>
            <p><strong>الهاتف:</strong> {selected.phone} — <a href={customerWhatsApp(selected.phone)} target="_blank" rel="noreferrer" style={{ color: '#1fb857', fontWeight: 700 }}>مراسلة واتساب</a></p>
            <p><strong>المحافظة:</strong> {selected.governorate}</p>
            <p><strong>العنوان:</strong> {selected.address}</p>
            {selected.notes && <p><strong>ملاحظات:</strong> {selected.notes}</p>}
            <p><strong>طريقة الدفع:</strong> {selected.paymentMethod === 'vodafone' ? 'فودافون كاش' : 'الدفع عند الاستلام'}</p>
            {selected.senderPhone && <p><strong>رقم المحوّل منه:</strong> {selected.senderPhone}</p>}
            {selected.couponCode && <p><strong>كود الخصم:</strong> {selected.couponCode}</p>}
            <p style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>{formatDate(selected.createdAt)}</p>

            <h4 style={{ margin: '16px 0 8px' }}>المنتجات</h4>
            {selected.items?.map((it: any) => (
              <div key={it.id} className="summary-row">
                <span>{it.productName}{it.size || it.color ? ` (${[it.size, it.color].filter(Boolean).join(' / ')})` : ''} × {it.quantity}</span>
                <strong>{money(it.price * it.quantity)}</strong>
              </div>
            ))}
            <div className="summary-row"><span>المجموع الفرعي</span><span>{money(selected.subtotal)}</span></div>
            {selected.discount > 0 && <div className="summary-row"><span>الخصم</span><span>-{money(selected.discount)}</span></div>}
            <div className="summary-row"><span>الشحن</span><span>{money(selected.shipping)}</span></div>
            <div className="summary-row summary-total"><span>الإجمالي</span><span>{money(selected.total)}</span></div>

            {selected.receiptUrl && (
              <>
                <h4 style={{ margin: '16px 0 8px' }}>🧾 إيصال فودافون كاش</h4>
                <a href={selected.receiptUrl} target="_blank" rel="noreferrer">
                  <img className="receipt-img" src={selected.receiptUrl} alt="إيصال التحويل" />
                </a>
                <p style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>اضغط على الصورة لعرضها بالحجم الكامل</p>
              </>
            )}

            <div className="form-group" style={{ marginTop: 16 }}>
              <label>تحديث حالة الطلب</label>
              <select value={selected.status} onChange={(e) => updateStatus(selected.id, e.target.value)}>
                {ORDER_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <a className="btn btn-green btn-block" href={`/admin/orders/${selected.id}/invoice`} target="_blank" rel="noreferrer" style={{ marginBottom: 10 }}>🖨️ فتح الفاتورة القابلة للطباعة</a>
            <button className="btn btn-ghost btn-block" onClick={() => setSelected(null)}>إغلاق</button>
          </div>
        </div>
      )}
    </div>
  );
}
