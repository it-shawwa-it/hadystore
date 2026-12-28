'use client';

import { useEffect, useState } from 'react';
import { adminFetch, uploadImageFile } from '../../../../lib/adminApi';
import { useToast } from '../../../../lib/toast';

const empty = { name: '', slug: '', description: '', image: '', sortOrder: '0' };

export default function AdminCategoriesPage() {
  const toast = useToast();
  const [cats, setCats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try { setCats(await adminFetch('/api/admin/categories')); }
    catch (e: any) { toast(e.message, 'error'); }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = { name: form.name, slug: form.slug || undefined, description: form.description, image: form.image, sortOrder: Number(form.sortOrder || 0) };
    try {
      if (editingId) await adminFetch(`/api/admin/categories/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
      else await adminFetch('/api/admin/categories', { method: 'POST', body: JSON.stringify(payload) });
      toast('تم حفظ القسم');
      setForm(empty); setEditingId(null);
      load();
    } catch (err: any) { toast(err.message, 'error'); }
    setSaving(false);
  };

  const edit = (c: any) => {
    setEditingId(c.id);
    setForm({ name: c.name, slug: c.slug, description: c.description || '', image: c.image || '', sortOrder: String(c.sortOrder || 0) });
  };

  const remove = async (c: any) => {
    if (!confirm(`حذف قسم "${c.name}"؟`)) return;
    try {
      await adminFetch(`/api/admin/categories/${c.id}`, { method: 'DELETE' });
      toast('تم حذف القسم');
      load();
    } catch (err: any) { toast(err.message, 'error'); }
  };

  const onImage = async (file: File | null) => {
    if (!file) return;
    try { setForm((f) => ({ ...f, image: '' })); const url = await uploadImageFile(file); setForm((f) => ({ ...f, image: url })); }
    catch (e: any) { toast(e.message, 'error'); }
  };

  return (
    <div>
      <h1>🗂️ الأقسام</h1>
      <div className="checkout-grid" style={{ gridTemplateColumns: '1fr 1.4fr' }}>
        <form className="form-card" onSubmit={save}>
          <h3 style={{ marginBottom: 16 }}>{editingId ? 'تعديل القسم' : 'إضافة قسم جديد'}</h3>
          <div className="form-group"><label>اسم القسم *</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
          <div className="form-group"><label>الرابط (slug)</label><input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} dir="ltr" placeholder="اتركه فارغاً للتوليد التلقائي" /></div>
          <div className="form-group"><label>الوصف</label><textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="form-group"><label>ترتيب العرض</label><input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} /></div>
          <div className="form-group">
            <label>صورة القسم</label>
            {form.image && <img src={form.image} alt="" style={{ height: 100, borderRadius: 10, marginBottom: 8, objectFit: 'cover' }} />}
            <label className="upload-box" style={{ display: 'block' }}>
              📷 رفع صورة
              <input type="file" accept="image/*" hidden onChange={(e) => onImage(e.target.files?.[0] || null)} />
            </label>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-primary" disabled={saving} style={{ flex: 1 }}>{saving ? 'جاري الحفظ...' : 'حفظ'}</button>
            {editingId && <button type="button" className="btn btn-ghost" onClick={() => { setForm(empty); setEditingId(null); }}>إلغاء التعديل</button>}
          </div>
        </form>

        {loading ? <div className="skeleton" style={{ height: 260 }} /> : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead><tr><th>الصورة</th><th>القسم</th><th>المنتجات</th><th>إجراءات</th></tr></thead>
              <tbody>
                {cats.map((c) => (
                  <tr key={c.id}>
                    <td><img src={c.image || '/placeholder.svg'} alt="" style={{ width: 52, height: 52, objectFit: 'cover', borderRadius: 8 }} /></td>
                    <td><strong>{c.name}</strong><div style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>{c.description}</div></td>
                    <td>{c.productCount}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-green btn-sm" onClick={() => edit(c)}>تعديل</button>
                        <button className="btn btn-danger btn-sm" onClick={() => remove(c)}>حذف</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {cats.length === 0 && <tr><td colSpan={4} className="text-center">لا توجد أقسام بعد</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
