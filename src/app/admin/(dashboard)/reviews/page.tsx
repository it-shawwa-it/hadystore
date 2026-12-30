'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { adminFetch } from '../../../../lib/adminApi';
import { useToast } from '../../../../lib/toast';
import { formatDate } from '../../../../lib/format';

export default function AdminReviewsPage() {
  const toast = useToast();
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'pending' | 'approved' | 'all'>('pending');

  const load = async () => {
    setLoading(true);
    try { setList(await adminFetch('/api/admin/reviews')); }
    catch (e: any) { toast(e.message, 'error'); }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const setApproved = async (r: any, approved: boolean) => {
    try {
      await adminFetch(`/api/admin/reviews/${r.id}`, { method: 'PUT', body: JSON.stringify({ isApproved: approved }) });
      toast(approved ? 'تم اعتماد التقييم — يظهر الآن في صفحة المنتج' : 'تم إخفاء التقييم');
      setList((prev) => prev.map((x) => (x.id === r.id ? { ...x, isApproved: approved } : x)));
    } catch (e: any) { toast(e.message, 'error'); }
  };

  const remove = async (r: any) => {
    if (!confirm('حذف هذا التقييم نهائياً؟')) return;
    try {
      await adminFetch(`/api/admin/reviews/${r.id}`, { method: 'DELETE' });
      toast('تم حذف التقييم');
      setList((prev) => prev.filter((x) => x.id !== r.id));
    } catch (e: any) { toast(e.message, 'error'); }
  };

  const pending = list.filter((r) => !r.isApproved);
  const approved = list.filter((r) => r.isApproved);
  const shown = tab === 'pending' ? pending : tab === 'approved' ? approved : list;

  return (
    <div>
      <h1>⭐ تقييمات المنتجات</h1>
      <p style={{ color: 'var(--muted)', marginBottom: 16, lineHeight: 1.8 }}>
        تقييمات يرسلها العملاء من صفحات المنتجات. راجِع كل تقييم واعتمده ليظهر للجميع، أو احذفه إن كان غير لائق.
      </p>
      <div className="filters">
        <div>
          <label>العرض</label>
          <select value={tab} onChange={(e) => setTab(e.target.value as any)}>
            <option value="pending">بانتظار المراجعة ({pending.length})</option>
            <option value="approved">المعتمدة والظاهرة ({approved.length})</option>
            <option value="all">الكل ({list.length})</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="skeleton" style={{ height: 260 }} />
      ) : shown.length === 0 ? (
        <div className="form-card text-center">
          <div style={{ fontSize: '2.4rem' }}>{tab === 'pending' ? '🎉' : '📭'}</div>
          <p style={{ marginTop: 8 }}>
            {tab === 'pending' ? 'لا توجد تقييمات بانتظار المراجعة — كل شيء مُعتمد' : 'لا توجد تقييمات في هذا القسم بعد'}
          </p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="admin-table">
            <thead><tr><th>العميل</th><th>المنتج</th><th>التقييم والرأي</th><th>التاريخ</th><th>إجراءات</th></tr></thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id} style={{ opacity: r.isApproved ? 1 : 0.92, background: r.isApproved ? undefined : 'var(--primary-light)' }}>
                  <td>
                    <strong>{r.name}</strong>
                    {r.phone && <div dir="ltr" style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>{r.phone}</div>}
                    <div>
                      {r.isApproved
                        ? <span className="status-pill status-delivered">معتمد وظاهر</span>
                        : <span className="status-pill status-new">بانتظار المراجعة</span>}
                    </div>
                  </td>
                  <td>
                    {r.productSlug ? (
                      <Link href={`/products/${r.productSlug}`} target="_blank" style={{ fontWeight: 600 }}>{r.productName}</Link>
                    ) : (
                      <span style={{ color: 'var(--muted)' }}>{r.productName}</span>
                    )}
                  </td>
                  <td>
                    <div>{'⭐'.repeat(r.rating || 5)}</div>
                    <div style={{ lineHeight: 1.8 }}>{r.text}</div>
                  </td>
                  <td>{formatDate(r.createdAt)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {r.isApproved ? (
                        <button className="btn btn-ghost btn-sm" onClick={() => setApproved(r, false)}>إخفاء</button>
                      ) : (
                        <button className="btn btn-green btn-sm" onClick={() => setApproved(r, true)}>اعتماد ✓</button>
                      )}
                      <button className="btn btn-danger btn-sm" onClick={() => remove(r)}>حذف</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
