'use client';

import { useEffect, useState } from 'react';
import { adminFetch } from '../../../../lib/adminApi';
import { useToast } from '../../../../lib/toast';
import { formatDate } from '../../../../lib/format';

export default function AdminMediaPage() {
  const toast = useToast();
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [kind, setKind] = useState('all');
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    try { setList(await adminFetch('/api/admin/media')); }
    catch (e: any) { toast(e.message, 'error'); }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const copyUrl = async (item: any) => {
    const full = `${window.location.origin}${item.url}`;
    try { await navigator.clipboard.writeText(full); toast('تم نسخ الرابط'); }
    catch { toast(full, 'error'); }
  };

  const remove = async (item: any) => {
    if (!confirm('حذف هذا الملف نهائياً من التخزين؟ لا يمكن التراجع.')) return;
    setBusyId(item.id);
    try {
      await adminFetch(`/api/admin/media/${item.id}`, { method: 'DELETE' });
      toast('تم حذف الملف');
      setList((prev) => prev.filter((x) => x.id !== item.id));
    } catch (e: any) { toast(e.message, 'error'); }
    setBusyId(null);
  };

  const shown = kind === 'all' ? list : list.filter((x) => (kind === 'receipt' ? x.kind === 'receipt' : x.kind !== 'receipt'));
  const imagesCount = list.filter((x) => x.kind !== 'receipt').length;
  const receiptsCount = list.length - imagesCount;

  return (
    <div>
      <h1>🖼️ مكتبة الوسائط</h1>
      <p style={{ color: 'var(--muted)', marginBottom: 16, lineHeight: 1.8 }}>
        كل الملفات المرفوعة على الموقع: صور المنتجات والشعار ({imagesCount}) وإيصالات الدفع ({receiptsCount}).
        الإيصالات خاصة ولا يراها إلا المديرون. احذف أي ملف غير مستخدم من هنا لتحرير المساحة.
      </p>
      <div className="filters">
        <div>
          <label>نوع الملفات</label>
          <select value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="all">الكل ({list.length})</option>
            <option value="image">صور ({imagesCount})</option>
            <option value="receipt">إيصالات دفع ({receiptsCount})</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="skeleton" style={{ height: 280 }} />
      ) : shown.length === 0 ? (
        <div className="form-card text-center">📭 لا توجد ملفات من هذا النوع بعد</div>
      ) : (
        <div className="product-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))' }}>
          {shown.map((item: any) => (
            <div key={item.id} className="product-card">
              <div className="product-img-wrap" style={{ aspectRatio: '1 / 1' }}>
                {item.kind === 'receipt' ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 6, background: 'var(--bg)' }}>
                    <span style={{ fontSize: '2.6rem' }}>🧾</span>
                    <span className="status-pill status-confirmed">إيصال دفع</span>
                  </div>
                ) : (
                  <img src={item.url} alt="" loading="lazy" />
                )}
              </div>
              <div className="product-body">
                <div style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>
                  #{item.id} • {formatDate(item.createdAt)}
                </div>
                <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                  <button className="btn btn-ghost btn-sm" onClick={() => copyUrl(item)}>📋 نسخ الرابط</button>
                  <a className="btn btn-ghost btn-sm" href={item.url} target="_blank" rel="noreferrer">فتح</a>
                  <button className="btn btn-danger btn-sm" onClick={() => remove(item)} disabled={busyId === item.id}>
                    {busyId === item.id ? 'جاري الحذف...' : 'حذف'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
