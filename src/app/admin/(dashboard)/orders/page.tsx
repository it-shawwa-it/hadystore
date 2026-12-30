'use client';

import { useEffect, useRef, useState } from 'react';
import { adminFetch, withToken } from '../../../../lib/adminApi';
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
  const [checkedIds, setCheckedIds] = useState<number[]>([]);
  const [bulkStatus, setBulkStatus] = useState('');
  const [bulkBusy, setBulkBusy] = useState(false);
  const [statusTemplate, setStatusTemplate] = useState('');
  const isNewList = useRef<boolean>(true);
  const prevPendingRef = useRef<Set<number>>(new Set());

  // نغمة تنبيه بسيطة عند وصول طلب جديد (Web Audio API — بدون ملفات خارجية)
  const playNewOrderSound = () => {
    try {
      const Ctx = window.AudioContext || (window as any).webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      [880, 1174, 880].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine'; osc.frequency.value = freq;
        const t = ctx.currentTime + i * 0.18;
        gain.gain.setValueAtTime(0.12, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(t); osc.stop(t + 0.18);
      });
    } catch {}
  };

  const load = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (status) params.set('status', status);
    if (search) params.set('search', search);
    try {
      const list: any[] = await adminFetch(`/api/admin/orders?${params.toString()}`);
      // تنبيه صوتي عند وصول طلبات جديدة «بانتظار التأكيد» (بعد أول تحميل)
      if (!isNewList.current) {
        const fresh = list.filter((o) => o.status === 'pending' && !prevPendingRef.current.has(o.id));
        if (fresh.length > 0) playNewOrderSound();
      }
      prevPendingRef.current = new Set(list.filter((o) => o.status === 'pending').map((o) => o.id));
      setOrders(list);
      setCheckedIds((prev) => prev.filter((id) => list.some((o) => o.id === id)));
    } catch (e: any) { toast(e.message, 'error'); }
    setLoading(false);
  };

  useEffect(() => { load(); }, [status, search]);

  useEffect(() => {
    fetch('/api/settings').then((r) => r.json()).then((st) => setStatusTemplate(st.order_status_whatsapp_template || '')).catch(() => {});
  }, []);

  // بعد أول تحميل نفعّل التنبيه الصوتي للطلبات القادمة
  useEffect(() => {
    if (!loading && orders.length >= 0) isNewList.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  // تحديث تلقائي كل 30 ثانية لالتقاط الطلبات الجديدة دون إعادة تحميل الصفحة
  useEffect(() => {
    const t = setInterval(() => { load(); }, 30000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  const toggleCheck = (id: number) =>
    setCheckedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  const toggleAll = () =>
    setCheckedIds((prev) => (prev.length === orders.length ? [] : orders.map((o) => o.id)));

  const applyBulk = async () => {
    if (!bulkStatus || bulkBusy || checkedIds.length === 0) return;
    if (!confirm(`تطبيق «${label(bulkStatus)}» على ${checkedIds.length} طلب؟`)) return;
    setBulkBusy(true);
    let ok = 0;
    for (const id of checkedIds) {
      try {
        await adminFetch(`/api/admin/orders/${id}`, { method: 'PUT', body: JSON.stringify({ status: bulkStatus }) });
        ok++;
      } catch {}
    }
    toast(`تم تحديث ${ok} من ${checkedIds.length} طلب`);
    setCheckedIds([]);
    setBulkBusy(false);
    load();
  };

  const label = (v: string) => ORDER_STATUSES.find((s) => s.value === v)?.label || v;

  const notifyCustomer = (o: any) => {
    const tpl = statusTemplate || 'عميلنا العزيز، تم تحديث حالة طلبك {order} إلى: {status}. شكراً لثقتك بالهادي ستور.';
    const msg = tpl.replaceAll('{order}', o.orderNumber).replaceAll('{status}', label(o.status));
    window.open(`${customerWhatsApp(o.phone)}?text=${encodeURIComponent(msg)}`, '_blank');
  };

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

      {checkedIds.length > 0 && (
        <div className="filters" style={{ alignItems: 'end', background: 'var(--primary-light)' }}>
          <div>
            <label>تغيير حالة {checkedIds.length} طلب محدد دفعة واحدة</label>
            <select value={bulkStatus} onChange={(e) => setBulkStatus(e.target.value)}>
              <option value="">اختر الحالة الجديدة...</option>
              {ORDER_STATUSES.map((st) => <option key={st.value} value={st.value}>{st.label}</option>)}
            </select>
          </div>
          <button className="btn btn-primary" onClick={applyBulk} disabled={!bulkStatus || bulkBusy}>
            {bulkBusy ? 'جاري التطبيق...' : `تطبيق على الكل (${checkedIds.length})`}
          </button>
          <button className="btn btn-ghost" onClick={() => setCheckedIds([])}>إلغاء التحديد</button>
        </div>
      )}

      {loading ? <div className="skeleton" style={{ height: 300 }} /> : (
        <div className="table-wrap">
          <table className="admin-table">
            <thead><tr><th><input type="checkbox" checked={orders.length > 0 && checkedIds.length === orders.length} onChange={toggleAll} aria-label="تحديد كل الطلبات" /></th><th>رقم الطلب</th><th>العميل</th><th>المحافظة</th><th>الإجمالي</th><th>الدفع</th><th>الحالة</th><th>إجراءات</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><input type="checkbox" checked={checkedIds.includes(o.id)} onChange={() => toggleCheck(o.id)} aria-label={`تحديد الطلب ${o.orderNumber}`} /></td>
                  <td><span dir="ltr" style={{ fontWeight: 700 }}>{o.orderNumber}</span><div style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>{formatDate(o.createdAt)}</div></td>
                  <td>{o.customerName}<div style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>{o.phone}</div></td>
                  <td>{o.governorate}</td>
                  <td><strong>{money(o.total)}</strong></td>
                  <td>{o.paymentMethod === 'vodafone' ? '📱 فودافون كاش' : '💵 عند الاستلام'}{o.receiptMediaId ? <div style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>يوجد إيصال</div> : ''}</td>
                  <td><span className={`status-pill status-${o.status}`}>{label(o.status)}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button className="btn btn-green btn-sm" onClick={() => setSelected(o)}>التفاصيل</button>
                      <a className="btn btn-ghost btn-sm" href={withToken(`/admin/orders/${o.id}/invoice`)} target="_blank" rel="noreferrer">فاتورة</a>
                      <a className="btn btn-whatsapp btn-sm" href={customerWhatsApp(o.phone)} target="_blank" rel="noreferrer">واتساب العميل</a>
                      <select
                        value={o.status}
                        onChange={(e) => updateStatus(o.id, e.target.value)}
                        aria-label="تغيير حالة سريع"
                        style={{ padding: '6px 8px', fontSize: '0.82rem' }}
                      >
                        {ORDER_STATUSES.map((st) => <option key={st.value} value={st.value}>{st.label}</option>)}
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && <tr><td colSpan={8} className="text-center">لا توجد طلبات مطابقة</td></tr>}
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
            <button className="btn btn-whatsapp btn-block" onClick={() => notifyCustomer(selected)} style={{ marginTop: 10 }}>
              💬 إشعار العميل واتساب بحالة الطلب الحالية ({label(selected.status)})
            </button>
            </div>
            <a className="btn btn-green btn-block" href={withToken(`/admin/orders/${selected.id}/invoice`)} target="_blank" rel="noreferrer" style={{ marginBottom: 10 }}>🖨️ فتح الفاتورة القابلة للطباعة</a>
            <button className="btn btn-ghost btn-block" onClick={() => setSelected(null)}>إغلاق</button>
          </div>
        </div>
      )}
    </div>
  );
}
