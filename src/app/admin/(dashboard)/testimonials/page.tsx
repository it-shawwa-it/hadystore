'use client';

import { useEffect, useState } from 'react';
import { adminFetch } from '../../../../lib/adminApi';
import { useToast } from '../../../../lib/toast';

const empty = { name: '', text: '', rating: '5' };

export default function AdminTestimonialsPage() {
  const toast = useToast();
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try { setList(await adminFetch('/api/admin/testimonials')); }
    catch (e: any) { toast(e.message, 'error'); }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = { name: form.name, text: form.text, rating: Number(form.rating) };
    try {
      if (editingId) await adminFetch(`/api/admin/testimonials/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
      else await adminFetch('/api/admin/testimonials', { method: 'POST', body: JSON.stringify({ ...payload, isActive: true }) });
      toast('تم حفظ الرأي — يظهر في الصفحة الرئيسية');
      setForm(empty); setEditingId(null);
      load();
    } catch (err: any) { toast(err.message, 'error'); }
    setSaving(false);
  };

  const edit = (t: any) => {
    setEditingId(t.id);
    setForm({ name: t.name, text: t.text, rating: String(t.rating || 5) });
  };

  const patch = async (t: any, body: any) => {
    try { await adminFetch(`/api/admin/testimonials/${t.id}`, { method: 'PUT', body: JSON.stringify(body) }); load(); }
    catch (e: any) { toast(e.message, 'error'); }
  };

  const remove = async (t: any) => {
    if (!confirm('حذف هذا الرأي نهائياً؟')) return;
    try { await adminFetch(`/api/admin/testimonials/${t.id}`, { method: 'DELETE' }); toast('تم حذف الرأي'); load(); }
    catch (e: any) { toast(e.message, 'error'); }
  };

  return (
    <div>
      <h1>💬 آراء العملاء</h1>
      <div className="checkout-grid" style={{ gridTemplateColumns: '1fr 1.4fr' }}>
        <form className="form-card" onSubmit={save}>
          <h3 style={{ marginBottom: 16 }}>{editingId ? 'تعديل الرأي' : 'إضافة رأي جديد'}</h3>
          <div className="form-group"><label>اسم العميل *</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
          <div className="form-group"><label>التقييم</label>
            <select value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })}>
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} نجوم {'⭐'.repeat(n)}</option>)}
            </select>
          </div>
          <div className="form-group"><label>نص الرأي *</label><textarea rows={3} value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} required /></div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-primary" disabled={saving} style={{ flex: 1 }}>{saving ? 'جاري الحفظ...' : 'حفظ'}</button>
            {editingId && <button type="button" className="btn btn-ghost" onClick={() => { setForm(empty); setEditingId(null); }}>إلغاء التعديل</button>}
          </div>
        </form>

        {loading ? <div className="skeleton" style={{ height: 260 }} /> : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead><tr><th>العميل</th><th>الرأي</th><th>الحالة</th><th>إجراءات</th></tr></thead>
              <tbody>
                {list.map((t) => (
                  <tr key={t.id}>
                    <td><strong>{t.name}</strong><div>{'⭐'.repeat(t.rating || 5)}</div></td>
                    <td>{t.text}</td>
                    <td>
                      <button className={`status-pill ${t.isActive ? 'status-delivered' : 'status-cancelled'}`} onClick={() => patch(t, { isActive: !t.isActive })}>
                        {t.isActive ? 'ظاهر' : 'مخفي'}
                      </button>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-green btn-sm" onClick={() => edit(t)}>تعديل</button>
                        <button className="btn btn-danger btn-sm" onClick={() => remove(t)}>حذف</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {list.length === 0 && <tr><td colSpan={4} className="text-center">لا توجد آراء بعد</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
