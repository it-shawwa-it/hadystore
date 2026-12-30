'use client';

import { useEffect, useState } from 'react';
import { adminFetch, uploadImageFile } from '../../../../lib/adminApi';
import { useToast } from '../../../../lib/toast';
import { money } from '../../../../lib/format';

type Product = any;

const emptyForm = {
  name: '', slug: '', categoryId: '', price: '', oldPrice: '', stock: '0',
  description: '', sizes: '', colors: '', sku: '', isActive: true, isFeatured: false,
};

export default function AdminProductsPage() {
  const toast = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Product | 'new' | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [images, setImages] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  const load = async () => {
    setLoading(true);
    try {
      const [ps, cs] = await Promise.all([adminFetch('/api/admin/products'), adminFetch('/api/admin/categories')]);
      setProducts(ps);
      setCategories(cs);
    } catch (e: any) { toast(e.message, 'error'); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(emptyForm); setImages([]); setEditing('new'); };
  const openEdit = (p: Product) => {
    setForm({
      name: p.name, slug: p.slug, categoryId: String(p.categoryId), price: String(p.price),
      oldPrice: p.oldPrice ? String(p.oldPrice) : '', stock: String(p.stock),
      description: p.description || '', sizes: (p.sizes || []).join('، '), colors: (p.colors || []).join('، '),
      sku: p.sku || '', isActive: p.isActive, isFeatured: p.isFeatured,
    });
    setImages((p.images || []).map((i: any) => i.url));
    setEditing(p);
  };

  const splitList = (s: string) => s.split(/[،,]/).map((x) => x.trim()).filter(Boolean);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name, slug: form.slug || undefined,
      categoryId: Number(form.categoryId),
      price: Number(form.price),
      oldPrice: form.oldPrice ? Number(form.oldPrice) : null,
      stock: Number(form.stock || 0),
      description: form.description,
      sizes: splitList(form.sizes), colors: splitList(form.colors),
      sku: form.sku, isActive: form.isActive, isFeatured: form.isFeatured,
      images,
    };
    try {
      if (editing === 'new') await adminFetch('/api/admin/products', { method: 'POST', body: JSON.stringify(payload) });
      else await adminFetch(`/api/admin/products/${(editing as Product).id}`, { method: 'PUT', body: JSON.stringify(payload) });
      toast('تم حفظ المنتج بنجاح');
      setEditing(null);
      load();
    } catch (err: any) { toast(err.message, 'error'); }
    setSaving(false);
  };

  const remove = async (p: Product) => {
    if (!confirm(`حذف منتج "${p.name}" نهائياً؟`)) return;
    try {
      await adminFetch(`/api/admin/products/${p.id}`, { method: 'DELETE' });
      toast('تم حذف المنتج');
      load();
    } catch (err: any) { toast(err.message, 'error'); }
  };

  const toggleActive = async (p: Product) => {
    try {
      await adminFetch(`/api/admin/products/${p.id}`, { method: 'PUT', body: JSON.stringify({ isActive: !p.isActive }) });
      load();
    } catch (err: any) { toast(err.message, 'error'); }
  };

  const patchProduct = async (p: Product, body: any) => {
    try {
      await adminFetch(`/api/admin/products/${p.id}`, { method: 'PUT', body: JSON.stringify(body) });
      load();
    } catch (err: any) { toast(err.message, 'error'); }
  };

  const duplicateProduct = async (p: Product) => {
    try {
      await adminFetch('/api/admin/products', {
        method: 'POST',
        body: JSON.stringify({
          name: `${p.name} (نسخة)`, categoryId: p.categoryId, price: p.price, oldPrice: p.oldPrice,
          stock: p.stock, description: p.description, sizes: p.sizes || [], colors: p.colors || [],
          sku: p.sku || '', isActive: false, isFeatured: false,
          images: (p.images || []).map((i: any) => i.url),
        }),
      });
      toast('تم نسخ المنتج وحفظه كمسودة مخفية — عدّله ثم أظهره');
      load();
    } catch (err: any) { toast(err.message, 'error'); }
  };

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    const urls: string[] = [];
    for (const f of Array.from(files)) {
      try { urls.push(await uploadImageFile(f)); }
      catch (e: any) { toast(e.message, 'error'); }
    }
    setImages((prev) => [...prev, ...urls]);
    setUploading(false);
  };

  const move = (idx: number, dir: -1 | 1) => {
    const next = [...images];
    const j = idx + dir;
    if (j < 0 || j >= next.length) return;
    [next[idx], next[j]] = [next[j], next[idx]];
    setImages(next);
  };

  const filtered = products.filter((p: Product) => {
    const q = searchQ.trim();
    if (q && !p.name.includes(q) && !(p.sku || '').includes(q)) return false;
    if (catFilter && String(p.categoryId) !== catFilter) return false;
    if (activeFilter === 'active' && !p.isActive) return false;
    if (activeFilter === 'hidden' && p.isActive) return false;
    if (activeFilter === 'featured' && !p.isFeatured) return false;
    return true;
  });

  const catName = (id: number) => categories.find((c) => c.id === id)?.name || '-';

  const exportProductsCsv = () => {
    const esc = (v: any) => `"${String(v ?? '').replaceAll('"', '""')}"`;
    const head = ['الاسم', 'SKU', 'القسم', 'السعر', 'السعر قبل الخصم', 'المخزون', 'مميز', 'ظاهر', 'الرابط'];
    const rows = filtered.map((p: any) => [
      p.name, p.sku || '', catName(p.categoryId), p.price, p.oldPrice ?? '', p.stock,
      p.isFeatured ? 'نعم' : 'لا', p.isActive ? 'نعم' : 'لا', `/products/${p.slug}`,
    ]);
    const csv = '\uFEFF' + [head, ...rows].map((r) => r.map(esc).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'products.csv'; a.click();
    URL.revokeObjectURL(url);
    toast(`تم تصدير ${rows.length} منتج`);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h1 style={{ margin: 0 }}>📦 المنتجات</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-green" onClick={exportProductsCsv} disabled={!filtered.length}>📥 تصدير CSV</button>
          <button className="btn btn-primary" onClick={openNew}>+ إضافة منتج</button>
        </div>
      </div>

      <div className="filters">
        <div>
          <label>بحث بالاسم أو SKU</label>
          <input value={searchQ} onChange={(e) => setSearchQ(e.target.value)} placeholder="ابحث..." />
        </div>
        <div>
          <label>القسم</label>
          <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
            <option value="">كل الأقسام</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label>الحالة</label>
          <select value={activeFilter} onChange={(e) => setActiveFilter(e.target.value)}>
            <option value="all">الكل</option>
            <option value="active">ظاهر</option>
            <option value="hidden">مخفي</option>
            <option value="featured">مميز فقط</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="skeleton" style={{ height: 300 }} />
      ) : (
        <div className="table-wrap">
          <table className="admin-table">
            <thead><tr><th>الصورة</th><th>المنتج</th><th>القسم</th><th>السعر</th><th>المخزون</th><th>الحالة</th><th>إجراءات</th></tr></thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td><img src={p.images?.[0]?.url || '/placeholder.svg'} alt="" style={{ width: 52, height: 52, objectFit: 'cover', borderRadius: 8 }} /></td>
                  <td><strong>{p.name}</strong>{p.sku && <div style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>{p.sku}</div>}</td>
                  <td>{catName(p.categoryId)}</td>
                  <td>{money(p.price)}{p.oldPrice && p.oldPrice > p.price && <div style={{ color: 'var(--muted)', textDecoration: 'line-through', fontSize: '0.8rem' }}>{money(p.oldPrice)}</div>}</td>
                  <td style={{ color: p.stock <= 5 ? 'var(--danger)' : 'inherit', fontWeight: 700 }}>{p.stock}</td>
                  <td>
                    <span className={`status-pill ${p.isActive ? 'status-delivered' : 'status-cancelled'}`}>{p.isActive ? 'ظاهر' : 'مخفي'}</span>
                    {p.isFeatured && <span className="status-pill status-preparing" style={{ marginInlineStart: 6 }}>مميز ⭐</span>}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button className="btn btn-green btn-sm" onClick={() => openEdit(p)}>تعديل</button>
                      <button className="btn btn-ghost btn-sm" onClick={() => toggleActive(p)}>{p.isActive ? 'إخفاء' : 'إظهار'}</button>
                      <button className="btn btn-ghost btn-sm" onClick={() => patchProduct(p, { isFeatured: !p.isFeatured })}>{p.isFeatured ? '★ مميز' : '☆ تمييز'}</button>
                      <button className="btn btn-ghost btn-sm" onClick={() => duplicateProduct(p)}>نسخ</button>
                      <button className="btn btn-danger btn-sm" onClick={() => remove(p)}>حذف</button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={7} className="text-center">لا توجد منتجات بعد</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <div className="modal-overlay" onClick={() => setEditing(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{editing === 'new' ? 'إضافة منتج جديد' : 'تعديل المنتج'}</h3>
            <form onSubmit={save}>
              <div className="form-row">
                <div className="form-group"><label>اسم المنتج *</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
                <div className="form-group"><label>القسم *</label>
                  <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} required>
                    <option value="">اختر القسم</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>السعر (ج.م) *</label><input type="number" min="1" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required /></div>
                <div className="form-group"><label>السعر قبل الخصم (ج.م)</label><input type="number" min="0" value={form.oldPrice} onChange={(e) => setForm({ ...form, oldPrice: e.target.value })} /></div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>المخزون *</label><input type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required /></div>
                <div className="form-group"><label>SKU / كود المنتج</label><input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} dir="ltr" /></div>
              </div>
              <div className="form-group"><label>الرابط (slug) — اتركه فارغاً ليُولَّد تلقائياً</label><input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} dir="ltr" /></div>
              <div className="form-group"><label>الوصف</label><textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
              <div className="form-row">
                <div className="form-group"><label>المقاسات (افصل بفاصلة)</label><input value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} placeholder="M، L، XL" /></div>
                <div className="form-group"><label>الألوان (افصل بفاصلة)</label><input value={form.colors} onChange={(e) => setForm({ ...form, colors: e.target.value })} placeholder="أحمر، أسود" /></div>
              </div>
              <div className="form-group">
                <label>صور المنتج</label>
                <div className="img-edit-list">
                  {images.map((url, i) => (
                    <div key={i} className="img-edit-item">
                      <img src={url} alt="" />
                      <span style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>الصورة {i + 1}{i === 0 ? ' (الرئيسية)' : ''}</span>
                      <span className="spacer" />
                      <button type="button" className="icon-btn" onClick={() => move(i, -1)}>↑</button>
                      <button type="button" className="icon-btn" onClick={() => move(i, 1)}>↓</button>
                      <button type="button" className="icon-btn danger" onClick={() => setImages(images.filter((_, x) => x !== i))}>✕</button>
                    </div>
                  ))}
                </div>
                <label className="upload-box" style={{ display: 'block' }}>
                  {uploading ? 'جاري رفع الصور...' : '📷 اضغط لرفع صور من الموبايل أو الكمبيوتر (يمكن اختيار عدة صور)'}
                  <input type="file" accept="image/*" multiple hidden onChange={(e) => onFiles(e.target.files)} />
                </label>
              </div>
              <div style={{ display: 'flex', gap: 20, marginBottom: 16 }}>
                <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> ظاهر في المتجر</label>
                <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} /> منتج مميز (الأكثر مبيعاً)</label>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-primary" disabled={saving || uploading} style={{ flex: 1 }}>
                  {saving ? <><span className="spinner" /> جاري الحفظ...</> : 'حفظ المنتج'}
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
