'use client';

import { useEffect, useState } from 'react';
import { ORDER_STATUSES } from '@/lib/data';
import { money, formatDate } from '@/lib/format';

const FLOW = ['new', 'confirmed', 'preparing', 'shipped', 'delivered'];
const ICONS: Record<string, string> = { new: '🆕', confirmed: '✅', preparing: '📦', shipped: '🚚', delivered: '🏁', cancelled: '❌' };

export default function TrackPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      const last = JSON.parse(localStorage.getItem('hadi-last-order') || '{}');
      if (last.orderNumber) setOrderNumber(last.orderNumber);
      if (last.phone) setPhone(last.phone);
    } catch {}
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderNumber, phone }),
      });
      const data = await res.json();
      if (data.ok) setResult(data);
      else setError(data.error || 'لم يتم العثور على الطلب');
    } catch {
      setError('تعذّر الاتصال بالخادم');
    }
    setLoading(false);
  };

  const status = result?.order?.status;
  const idx = FLOW.indexOf(status);
  const progress = status === 'cancelled' ? 100 : idx >= 0 ? (idx / (FLOW.length - 1)) * 84 : 0;

  return (
    <div className="container">
      <div className="page-head">
        <h1 className="section-title">📦 تتبع طلبك</h1>
        <p className="section-sub">أدخل رقم الطلب ورقم الهاتف المستخدم في الطلب</p>
      </div>
      <div className="form-card" style={{ maxWidth: 560, marginBottom: 24 }}>
        <form onSubmit={submit}>
          <div className="form-group">
            <label>رقم الطلب</label>
            <input value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} placeholder="HS-xxxxxxxx" required dir="ltr" style={{ textAlign: 'end' }} />
          </div>
          <div className="form-group">
            <label>رقم الهاتف</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01xxxxxxxxx" inputMode="tel" required />
          </div>
          <button className="btn btn-primary btn-block" disabled={loading}>
            {loading ? <><span className="spinner" /> جاري البحث...</> : '🔍 تتبع الطلب'}
          </button>
        </form>
        {error && <div className="alert alert-error" style={{ marginTop: 16 }}>{error}</div>}
      </div>

      {result && (
        <div className="form-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <h3>طلب <span dir="ltr">{result.order.orderNumber}</span></h3>
            <span className={`status-pill status-${result.order.status}`}>
              {ORDER_STATUSES.find((s) => s.value === result.order.status)?.label}
            </span>
          </div>
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
            {result.order.customerName} — {result.order.governorate} — {formatDate(result.order.createdAt)}
          </p>

          {status !== 'cancelled' ? (
            <div className="track-steps">
              <div className="track-progress" style={{ width: `${progress}%` }} />
              {FLOW.map((s, i) => (
                <div key={s} className={`track-step ${i < idx ? 'done' : i === idx ? 'current' : ''}`}>
                  <div className="track-dot">{ICONS[s]}</div>
                  <span>{ORDER_STATUSES.find((x) => x.value === s)?.label}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="alert alert-error" style={{ marginTop: 16 }}>هذا الطلب ملغي. تواصل مع المتجر لمزيد من التفاصيل.</div>
          )}

          <table className="admin-table" style={{ minWidth: 0, marginTop: 8 }}>
            <thead><tr><th>المنتج</th><th>الكمية</th><th>السعر</th></tr></thead>
            <tbody>
              {result.items.map((it: any) => (
                <tr key={it.id}>
                  <td>{it.productName}{it.size || it.color ? ` (${[it.size, it.color].filter(Boolean).join(' / ')})` : ''}</td>
                  <td>{it.quantity}</td>
                  <td>{money(it.price * it.quantity)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ marginTop: 12 }}>
            <div className="summary-row"><span>المجموع الفرعي</span><span>{money(result.order.subtotal)}</span></div>
            {result.order.discount > 0 && <div className="summary-row"><span>الخصم</span><span>-{money(result.order.discount)}</span></div>}
            <div className="summary-row"><span>الشحن</span><span>{money(result.order.shipping)}</span></div>
            <div className="summary-row summary-total"><span>الإجمالي</span><span>{money(result.order.total)}</span></div>
            <p style={{ color: 'var(--muted)' }}>طريقة الدفع: {result.order.paymentMethod === 'vodafone' ? 'فودافون كاش' : 'الدفع عند الاستلام'}</p>
          </div>
        </div>
      )}
    </div>
  );
}
