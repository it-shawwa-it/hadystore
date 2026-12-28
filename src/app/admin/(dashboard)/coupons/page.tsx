'use client';

import { useEffect, useState } from 'react';
import { adminFetch } from '../../../../lib/adminApi';
import { useToast } from '../../../../lib/toast';
import { money } from '../../../../lib/format';

const empty = { code: '', type: 'percent', value: '', minOrder: '0', maxUses: '', expiresAt: '', isActive: true };

export default function AdminCouponsPage() {
  const toast = useToast();
  const [coupons, setCoupons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try { setCoupons(await adminFetch('/api/admin/coupons')); }
    catch (e: any) { toast(e.message, 'error'); }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      code: form.code, type: form.type, value: Number(form.value),
      minOrder: Number(form.minOrder || 0),
      maxUses: form.maxUses ? Number(form.maxUses) : null,
      expiresAt: form.expiresAt || null,
      isActive: form.isActive,
    };
    try {
      if (editingId) await adminFetch(`/api/admin/coupons/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
      else await adminFetch('/api/admin/coupons', { method: 'POST', body: JSON.stringify(payload) });
      toast('تم حفظ الكوبون');
      setForm(empty); setEditingId(null);
      load();
    } catch (err: any) { toast(err.message, 'error'); }
    setSaving(false);
  };

  const edit = (c: any) => {
    setEditingId(c.id);
    setForm({
      code: c.code, type: c.type, value: String(c.value), minOrder: String(c.minOrder || 0),
      maxUses: c.maxUses ? String(c.maxUses) : '',
      expiresAt: c.expiresAt ? new Date(c.expiresAt).toISOString().slice(0, 10) : '',
      isActive: c.isActive,
    });
  };

  const patch = async (c: any, body: any, msg: string) => {
    try { await adminFetch(`/api/admin/coupons/${c.id}`, { method: 'PUT', body: JSON.stringify(body) }); toast(msg); load(); }
    catch (e: any) { toast(e.message, 'error'); }
  };

  const remove = async (c: any) => {
    if (!confirm(`حذف كوبون ${c.code}؟`)) return;
    try { await adminFetch(`/api/admin/coupons/${c.id}`, { method: 'DELETE' }); toast('تم حذف الكوبون'); load(); }
    catch (e: any) { toast(e.message, 'error'); }
  };

  return (
    <div>
      <h1>🎟️ كوبونات الخصم</h1>
      <div className="checkout-grid" style={{ gridTemplateColumns: '1fr 1.4fr' }}>
        <form className="form-card" onSubmit={save}>
          <h3 style={{ marginBottom: 16 }}>{editingId ? 'تعديل الكوبون' : 'إضافة كوبون جديد'}</h3>
          <div className="form-group"><label>كود الخصم *</label><input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} dir="ltr" required /></div>
          <div className="form-row">
            <div className="form-group"><label>نوع الخصم</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="percent">نسبة مئوية %</option>
                <option value="fixed">قيمة ثابتة (ج.م)</option>
              </select>
            </div>
            <div className="form-group"><label>قيمة الخصم *</label><input type="number" min="1" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} required /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>الحد الأدنى للطلب (ج.م)</label><input type="number" min="0" value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: e.target.value })} /></div>
            <div className="form-group"><label>أقصى عدد مرات استخدام</label><input type="number" min="1" value={form.maxUses} onChange={(e) => setForm({ ...form, maxUses: e.target.value })} placeholder="بدون حد" /></div>
          </div>
          <div className="form-group"><label>تاريخ الانتهاء</label><input type="date" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} /></div>
          <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 16 }}>
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> مفعّل
          </label>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-primary" disabled={saving} style={{ flex: 1 }}>{saving ? 'جاري الحفظ...' : 'حفظ'}</button>
            {editingId && <button type="button" className="btn btn-ghost" onClick={() => { setForm(empty); setEditingId(null); }}>إلغاء التعديل</button>}
          </div>
        </form>

        {loading ? <div className="skeleton" style={{ height: 260 }} /> : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead><tr><th>الكود</th><th>الخصم</th><th>الحد الأدنى</th><th>الاستخدام</th><th>الحالة</th><th>إجراءات</th></tr></thead>
              <tbody>
                {coupons.map((c) => (
                  <tr key={c.id}>
                    <td><strong dir="ltr">{c.code}</strong></td>
                    <td>{c.type === 'percent' ? `${c.value}%` : money(c.value)}</td>
                    <td>{money(c.minOrder || 0)}</td>
                    <td>{c.usedCount}{c.maxUses ? ` / ${c.maxUses}` : ''}</td>
                    <td>
                      <button className={`status-pill ${c.isActive ? 'status-delivered' : 'status-cancelled'}`} onClick={() => patch(c, { isActive: !c.isActive }, c.isActive ? 'تم إيقاف الكوبون' : 'تم تفعيل الكوبون')}>
                        {c.isActive ? 'مفعّل' : 'موقوف'}
                      </button>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-green btn-sm" onClick={() => edit(c)}>تعديل</button>
                        <button className="btn btn-danger btn-sm" onClick={() => remove(c)}>حذف</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {coupons.length === 0 && <tr><td colSpan={6} className="text-center">لا توجد كوبونات بعد</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
