'use client';

import { useEffect, useState } from 'react';
import { adminFetch, uploadImageFile } from '../../../../lib/adminApi';
import { useToast } from '../../../../lib/toast';
import { GOVERNORATES } from '../../../../lib/data';

export default function AdminSettingsPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [store, setStore] = useState<Record<string, string>>({});
  const [shipping, setShipping] = useState<Record<string, string>>({});
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [tForm, setTForm] = useState({ name: '', text: '', rating: '5' });
  const [editingT, setEditingT] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const s = await adminFetch('/api/admin/settings');
      const ship: Record<string, string> = {};
      for (const g of GOVERNORATES) ship[g.name] = s[`shipping:${g.name}`] ?? String(g.shipping);
      setShipping(ship);
      setStore(s);
      setTestimonials(await adminFetch('/api/admin/testimonials'));
    } catch (e: any) { toast(e.message, 'error'); }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const saveKeys = async (body: Record<string, string>, msg: string) => {
    try {
      await adminFetch('/api/admin/settings', { method: 'PUT', body: JSON.stringify(body) });
      toast(msg);
      load();
    } catch (e: any) { toast(e.message, 'error'); }
  };

  const saveStore = (e: React.FormEvent) => {
    e.preventDefault();
    saveKeys(
      {
        store_name: store.store_name || '', store_email: store.store_email || '',
        store_phone: store.store_phone || '', store_address: store.store_address || '',
        whatsapp_number: store.whatsapp_number || '', vodafone_number: store.vodafone_number || '',
        hero_title: store.hero_title || '', hero_subtitle: store.hero_subtitle || '',
        hero_image: store.hero_image || '', promo_text: store.promo_text || '',
        free_shipping_threshold: store.free_shipping_threshold || '0',
      },
      'تم حفظ إعدادات المتجر وستُطبق فوراً في الواجهة',
    );
  };

  const saveShipping = (e: React.FormEvent) => {
    e.preventDefault();
    const body: Record<string, string> = {};
    for (const [gov, val] of Object.entries(shipping)) body[`shipping:${gov}`] = val;
    saveKeys(body, 'تم حفظ مصاريف الشحن لكل محافظة');
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.newPassword !== pw.confirm) return toast('تأكيد كلمة المرور غير مطابق', 'error');
    try {
      await adminFetch('/api/admin/password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword: pw.currentPassword, newPassword: pw.newPassword }),
      });
      toast('تم تغيير كلمة المرور بنجاح');
      setPw({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err: any) { toast(err.message, 'error'); }
  };

  const onHeroImage = async (file: File | null) => {
    if (!file) return;
    try { const url = await uploadImageFile(file); setStore((s) => ({ ...s, hero_image: url })); toast('تم رفع الصورة — اضغط حفظ'); }
    catch (e: any) { toast(e.message, 'error'); }
  };

  const saveTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingT) await adminFetch(`/api/admin/testimonials/${editingT}`, { method: 'PUT', body: JSON.stringify({ name: tForm.name, text: tForm.text, rating: Number(tForm.rating) }) });
      else await adminFetch('/api/admin/testimonials', { method: 'POST', body: JSON.stringify({ name: tForm.name, text: tForm.text, rating: Number(tForm.rating), isActive: true }) });
      toast('تم حفظ الرأي');
      setTForm({ name: '', text: '', rating: '5' }); setEditingT(null);
      load();
    } catch (err: any) { toast(err.message, 'error'); }
  };

  const patchT = async (t: any, body: any) => {
    try { await adminFetch(`/api/admin/testimonials/${t.id}`, { method: 'PUT', body: JSON.stringify(body) }); load(); }
    catch (e: any) { toast(e.message, 'error'); }
  };

  const deleteT = async (t: any) => {
    if (!confirm('حذف هذا الرأي؟')) return;
    try { await adminFetch(`/api/admin/testimonials/${t.id}`, { method: 'DELETE' }); load(); }
    catch (e: any) { toast(e.message, 'error'); }
  };

  if (loading) return (<div><h1>⚙️ الإعدادات</h1><div className="skeleton" style={{ height: 320 }} /></div>);

  const set = (k: string, v: string) => setStore((s) => ({ ...s, [k]: v }));

  return (
    <div>
      <h1>⚙️ إعدادات المتجر</h1>

      <form className="form-card mb-2" onSubmit={saveStore}>
        <h3 style={{ marginBottom: 16 }}>بيانات المتجر والتواصل</h3>
        <div className="form-row">
          <div className="form-group"><label>اسم المتجر</label><input value={store.store_name || ''} onChange={(e) => set('store_name', e.target.value)} /></div>
          <div className="form-group"><label>البريد الإلكتروني</label><input value={store.store_email || ''} onChange={(e) => set('store_email', e.target.value)} dir="ltr" /></div>
        </div>
        <div className="form-row">
          <div className="form-group"><label>رقم الهاتف</label><input value={store.store_phone || ''} onChange={(e) => set('store_phone', e.target.value)} /></div>
          <div className="form-group"><label>العنوان</label><input value={store.store_address || ''} onChange={(e) => set('store_address', e.target.value)} /></div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>رقم واتساب المتجر (بصيغة دولية بدون +)</label>
            <input value={store.whatsapp_number || ''} onChange={(e) => set('whatsapp_number', e.target.value)} dir="ltr" placeholder="2010xxxxxxxx" />
            <p style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>يُستخدم في زر واتساب العائم ورسائل الطلبات وأزرار المنتجات</p>
          </div>
          <div className="form-group">
            <label>رقم فودافون كاش</label>
            <input value={store.vodafone_number || ''} onChange={(e) => set('vodafone_number', e.target.value)} dir="ltr" placeholder="01xxxxxxxxx" />
            <p style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>يظهر للعميل في صفحة الدفع مع زر نسخ الرقم</p>
          </div>
        </div>
        <div className="form-group"><label>نص شريط العروض أعلى الموقع</label><input value={store.promo_text || ''} onChange={(e) => set('promo_text', e.target.value)} /></div>
        <h3 style={{ margin: '20px 0 16px' }}>الصفحة الرئيسية (Hero)</h3>
        <div className="form-row">
          <div className="form-group"><label>العنوان الرئيسي</label><input value={store.hero_title || ''} onChange={(e) => set('hero_title', e.target.value)} /></div>
          <div className="form-group"><label>النص الفرعي</label><input value={store.hero_subtitle || ''} onChange={(e) => set('hero_subtitle', e.target.value)} /></div>
        </div>
        <div className="form-group">
          <label>صورة البانر</label>
          {store.hero_image && <img src={store.hero_image} alt="" style={{ height: 120, borderRadius: 10, marginBottom: 8, objectFit: 'cover' }} />}
          <div style={{ display: 'flex', gap: 8 }}>
            <input value={store.hero_image || ''} onChange={(e) => set('hero_image', e.target.value)} dir="ltr" placeholder="رابط الصورة أو ارفع صورة" style={{ flex: 1 }} />
            <label className="btn btn-ghost btn-sm" style={{ display: 'inline-flex' }}>
              📷 رفع
              <input type="file" accept="image/*" hidden onChange={(e) => onHeroImage(e.target.files?.[0] || null)} />
            </label>
          </div>
        </div>
        <div className="form-group"><label>شحن مجاني للطلبات من (ج.م) — 0 يعني إيقاف الميزة</label><input type="number" min="0" value={store.free_shipping_threshold || '0'} onChange={(e) => set('free_shipping_threshold', e.target.value)} /></div>
        <button className="btn btn-primary">حفظ إعدادات المتجر</button>
      </form>

      <form className="form-card mb-2" onSubmit={saveShipping}>
        <h3 style={{ marginBottom: 8 }}>🚚 مصاريف الشحن لكل محافظة</h3>
        <p style={{ color: 'var(--muted)', marginBottom: 16 }}>تُطبق القيم هنا فوراً في صفحة إتمام الطلب وصفحة سياسة الشحن.</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(180px,1fr))', gap: 12 }}>
          {GOVERNORATES.map((g) => (
            <div className="form-group" key={g.name} style={{ marginBottom: 0 }}>
              <label>{g.name}</label>
              <input type="number" min="0" value={shipping[g.name] ?? ''} onChange={(e) => setShipping((s) => ({ ...s, [g.name]: e.target.value }))} />
            </div>
          ))}
        </div>
        <button className="btn btn-primary mt-2">حفظ مصاريف الشحن</button>
      </form>

      <form className="form-card mb-2" onSubmit={changePassword}>
        <h3 style={{ marginBottom: 16 }}>🔐 تغيير كلمة مرور المدير</h3>
        <div className="form-row">
          <div className="form-group"><label>كلمة المرور الحالية</label><input type="password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} required /></div>
          <div className="form-group"><label>كلمة المرور الجديدة (8 أحرف على الأقل)</label><input type="password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required /></div>
        </div>
        <div className="form-group"><label>تأكيد كلمة المرور الجديدة</label><input type="password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} required /></div>
        <button className="btn btn-green">تغيير كلمة المرور</button>
      </form>

      <div className="form-card">
        <h3 style={{ marginBottom: 16 }}>💬 آراء العملاء (تظهر في الصفحة الرئيسية)</h3>
        {testimonials.map((t) => (
          <div key={t.id} className="summary-row" style={{ borderBottom: '1px solid var(--border)' }}>
            <span><strong>{t.name}</strong> — {t.text} {'⭐'.repeat(t.rating || 5)}</span>
            <span style={{ display: 'flex', gap: 6 }}>
              <button className="btn btn-ghost btn-sm" onClick={() => patchT(t, { isActive: !t.isActive })}>{t.isActive ? 'إخفاء' : 'إظهار'}</button>
              <button className="btn btn-green btn-sm" onClick={() => { setEditingT(t.id); setTForm({ name: t.name, text: t.text, rating: String(t.rating || 5) }); }}>تعديل</button>
              <button className="btn btn-danger btn-sm" onClick={() => deleteT(t)}>حذف</button>
            </span>
          </div>
        ))}
        <form onSubmit={saveTestimonial} style={{ marginTop: 16 }}>
          <div className="form-row">
            <div className="form-group"><label>اسم العميل</label><input value={tForm.name} onChange={(e) => setTForm({ ...tForm, name: e.target.value })} required /></div>
            <div className="form-group"><label>التقييم</label>
              <select value={tForm.rating} onChange={(e) => setTForm({ ...tForm, rating: e.target.value })}>
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} نجوم</option>)}
              </select>
            </div>
          </div>
          <div className="form-group"><label>نص الرأي</label><textarea rows={2} value={tForm.text} onChange={(e) => setTForm({ ...tForm, text: e.target.value })} required /></div>
          <button className="btn btn-primary">{editingT ? 'حفظ التعديل' : 'إضافة رأي'}</button>
          {editingT && <button type="button" className="btn btn-ghost" style={{ marginInlineStart: 8 }} onClick={() => { setEditingT(null); setTForm({ name: '', text: '', rating: '5' }); }}>إلغاء</button>}
        </form>
      </div>
    </div>
  );
}
