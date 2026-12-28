'use client';

import { useEffect, useState } from 'react';
import { adminFetch } from '../../../../lib/adminApi';
import { useToast } from '../../../../lib/toast';
import { formatDate } from '../../../../lib/format';

export default function AdminSubscribersPage() {
  const toast = useToast();
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try { setList(await adminFetch('/api/admin/subscribers')); }
    catch (e: any) { toast(e.message, 'error'); }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const remove = async (s: any) => {
    if (!confirm(`حذف المشترك ${s.email}؟`)) return;
    try {
      await adminFetch(`/api/admin/subscribers/${s.id}`, { method: 'DELETE' });
      toast('تم حذف المشترك');
      load();
    } catch (e: any) { toast(e.message, 'error'); }
  };

  const exportCsv = () => {
    const esc = (v: any) => `"${String(v ?? '').replaceAll('"', '""')}"`;
    const rows = list.map((s) => [s.email, new Date(s.createdAt).toLocaleString('ar-EG')]);
    const csv = '\uFEFF' + [['البريد الإلكتروني', 'تاريخ الاشتراك'], ...rows].map((r) => r.map(esc).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'subscribers.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h1 style={{ margin: 0 }}>✉️ مشتركو النشرة البريدية ({list.length})</h1>
        <button className="btn btn-green" onClick={exportCsv} disabled={!list.length}>تصدير CSV</button>
      </div>
      {loading ? <div className="skeleton" style={{ height: 260 }} /> : (
        <div className="table-wrap">
          <table className="admin-table">
            <thead><tr><th>#</th><th>البريد الإلكتروني</th><th>تاريخ الاشتراك</th><th>إجراءات</th></tr></thead>
            <tbody>
              {list.map((s, i) => (
                <tr key={s.id}>
                  <td>{i + 1}</td>
                  <td dir="ltr" style={{ textAlign: 'end' }}>{s.email}</td>
                  <td>{formatDate(s.createdAt)}</td>
                  <td><button className="btn btn-danger btn-sm" onClick={() => remove(s)}>حذف</button></td>
                </tr>
              ))}
              {list.length === 0 && <tr><td colSpan={4} className="text-center">لا يوجد مشتركون بعد — يظهرون هنا عند اشتراك العملاء من فوتر الموقع</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
