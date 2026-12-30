'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { adminFetch, uploadImageFile } from '../../../../lib/adminApi';
import { useToast } from '../../../../lib/toast';
import { GOVERNORATES, DEFAULT_HOME_FEATURES, parseHomeFeatures, type HomeFeature } from '../../../../lib/data';

const MAIN_KEYS = [
  'store_name', 'logo_url', 'logo_tagline', 'store_email', 'store_phone', 'store_address',
  'facebook_url', 'instagram_url', 'tiktok_url', 'youtube_url', 'footer_about', 'contact_hours',
  'whatsapp_number', 'vodafone_number',
  'promo_text', 'hero_title', 'hero_subtitle', 'hero_image',
  'show_categories_section', 'show_featured_section', 'show_latest_section', 'show_testimonials_section',
  'enable_cod', 'enable_vodafone', 'cod_instructions', 'vodafone_instructions', 'free_shipping_threshold',
  'whatsapp_float_enabled', 'whatsapp_general_message', 'product_inquiry_template', 'order_whatsapp_note', 'order_status_whatsapp_template',
  'seo_title', 'seo_description', 'seo_og_image',
  'about_content', 'faq_content', 'shipping_intro', 'returns_content', 'privacy_content', 'terms_content',
  'maintenance_mode', 'maintenance_message',
];

const QUICK_NAV = [
  { id: 'identity', label: 'الهوية والشعار' },
  { id: 'contact', label: 'التواصل والسوشيال' },
  { id: 'home', label: 'الصفحة الرئيسية' },
  { id: 'payments', label: 'الدفع وواتساب' },
  { id: 'pages', label: 'صفحات المحتوى' },
  { id: 'seo', label: 'SEO والصيانة' },
  { id: 'shipping', label: 'الشحن' },
];
const jumpTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

export default function AdminSettingsPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [store, setStore] = useState<Record<string, string>>({});
  const [shipping, setShipping] = useState<Record<string, string>>({});
  const [features, setFeatures] = useState<HomeFeature[]>(DEFAULT_HOME_FEATURES);
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });

  const load = async () => {
    setLoading(true);
    try {
      const s = await adminFetch('/api/admin/settings');
      const ship: Record<string, string> = {};
      for (const g of GOVERNORATES) ship[g.name] = s[`shipping:${g.name}`] ?? String(g.shipping);
      setShipping(ship);
      setStore(s);
      setFeatures(parseHomeFeatures(s.home_features_json));
    } catch (e: any) { toast(e.message, 'error'); }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const set = (k: string, v: string) => setStore((s) => ({ ...s, [k]: v }));
  const setBool = (k: string, v: boolean) => set(k, v ? '1' : '0');
  const enabled = (k: string) => store[k] !== '0';

  const saveKeys = async (body: Record<string, string>, msg: string) => {
    try {
      await adminFetch('/api/admin/settings', { method: 'PUT', body: JSON.stringify(body) });
      toast(msg);
      load();
    } catch (e: any) { toast(e.message, 'error'); }
  };

  const saveMain = (e: React.FormEvent) => {
    e.preventDefault();
    const body: Record<string, string> = {};
    for (const k of MAIN_KEYS) body[k] = String(store[k] ?? '');
    body.home_features_json = JSON.stringify(features.filter((f) => f.title.trim()));
    saveKeys(body, 'تم حفظ جميع الإعدادات — ستُطبق فوراً في المتجر');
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

  const onUpload = async (key: string, file: File | null) => {
    if (!file) return;
    try {
      const url = await uploadImageFile(file);
      set(key, url);
      toast('تم رفع الصورة — اضغط حفظ الإعدادات لتطبيقها');
    } catch (e: any) { toast(e.message, 'error'); }
  };

  const moveFeature = (idx: number, dir: -1 | 1) => {
    const next = [...features];
    const j = idx + dir;
    if (j < 0 || j >= next.length) return;
    [next[idx], next[j]] = [next[j], next[idx]];
    setFeatures(next);
  };

  if (loading) return (<div><h1>⚙️ الإعدادات</h1><div className="skeleton" style={{ height: 320 }} /></div>);

  const toggleRow = (label: string, k: string, hint?: string) => (
    <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
      <input type="checkbox" checked={enabled(k)} onChange={(e) => setBool(k, e.target.checked)} style={{ marginTop: 5 }} />
      <span>
        <strong style={{ display: 'block' }}>{label}</strong>
        {hint && <span style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>{hint}</span>}
      </span>
    </label>
  );

  const uploadBox = (label: string, k: string) => (
    <div className="form-group">
      <label>{label}</label>
      {store[k] && <img src={store[k]} alt="" style={{ height: 80, borderRadius: 10, marginBottom: 8, objectFit: 'contain' }} />}
      <div style={{ display: 'flex', gap: 8 }}>
        <input value={store[k] || ''} onChange={(e) => set(k, e.target.value)} dir="ltr" placeholder="رابط الصورة — أو ارفع ملفاً" style={{ flex: 1 }} />
        <label className="btn btn-ghost btn-sm" style={{ display: 'inline-flex' }}>
          📷 رفع
          <input type="file" accept="image/*" hidden onChange={(e) => onUpload(k, e.target.files?.[0] || null)} />
        </label>
        {store[k] && <button type="button" className="btn btn-ghost btn-sm" onClick={() => set(k, '')}>إزالة</button>}
      </div>
    </div>
  );

  const contentArea = (label: string, k: string, rows = 8) => (
    <div className="form-group">
      <label>{label}</label>
      <textarea rows={rows} value={store[k] || ''} onChange={(e) => set(k, e.target.value)} />
    </div>
  );

  return (
    <div>
      <h1>⚙️ إعدادات المتجر — التحكم الكامل في المحتوى</h1>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18, position: 'sticky', top: 8, zIndex: 5, background: 'var(--bg)', padding: '10px 0' }}>
        {QUICK_NAV.map((n) => (
          <button key={n.id} type="button" className="btn btn-ghost btn-sm" onClick={() => jumpTo(n.id)}>⬇ {n.label}</button>
        ))}
        <button type="button" className="btn btn-primary btn-sm" onClick={(e) => saveMain(e as any)} >💾 حفظ كل الإعدادات</button>
      </div>

      <form onSubmit={saveMain}>
        <div className="form-card mb-2">
          <h3 id="identity" style={{ marginBottom: 16 , scrollMarginTop: '110px' }}>🎨 هوية المتجر والشعار</h3>
          {uploadBox('شعار المتجر (اتركه فارغاً لاستخدام اللوجو الافتراضي الجاهز)', 'logo_url')}
          <div className="form-row">
            <div className="form-group"><label>اسم المتجر</label><input value={store.store_name || ''} onChange={(e) => set('store_name', e.target.value)} /></div>
            <div className="form-group"><label>النص أسفل الشعار (بالإنجليزية عادة)</label><input value={store.logo_tagline || ''} onChange={(e) => set('logo_tagline', e.target.value)} dir="ltr" placeholder="AL HADI STORE" /></div>
          </div>
        </div>

        <div className="form-card mb-2">
          <h3 id="contact" style={{ marginBottom: 16 , scrollMarginTop: '110px' }}>📞 بيانات التواصل والسوشيال ميديا</h3>
          <div className="form-row">
            <div className="form-group"><label>البريد الإلكتروني</label><input value={store.store_email || ''} onChange={(e) => set('store_email', e.target.value)} dir="ltr" /></div>
            <div className="form-group"><label>رقم الهاتف</label><input value={store.store_phone || ''} onChange={(e) => set('store_phone', e.target.value)} /></div>
          </div>
          <div className="form-group"><label>العنوان</label><input value={store.store_address || ''} onChange={(e) => set('store_address', e.target.value)} /></div>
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
          <div className="form-row">
            <div className="form-group"><label>فيسبوك (رابط)</label><input value={store.facebook_url || ''} onChange={(e) => set('facebook_url', e.target.value)} dir="ltr" placeholder="https://facebook.com/..." /></div>
            <div className="form-group"><label>انستقرام (رابط)</label><input value={store.instagram_url || ''} onChange={(e) => set('instagram_url', e.target.value)} dir="ltr" placeholder="https://instagram.com/..." /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>تيك توك (رابط)</label><input value={store.tiktok_url || ''} onChange={(e) => set('tiktok_url', e.target.value)} dir="ltr" placeholder="https://tiktok.com/@..." /></div>
            <div className="form-group"><label>يوتيوب (رابط)</label><input value={store.youtube_url || ''} onChange={(e) => set('youtube_url', e.target.value)} dir="ltr" placeholder="https://youtube.com/@..." /></div>
          </div>
          <div className="form-group"><label>نص «من نحن» المختصر في فوتر الموقع</label><textarea rows={2} value={store.footer_about || ''} onChange={(e) => set('footer_about', e.target.value)} /></div>
          <div className="form-group"><label>مواعيد خدمة العملاء</label><input value={store.contact_hours || ''} onChange={(e) => set('contact_hours', e.target.value)} /></div>
        </div>

        <div className="form-card mb-2">
          <h3 id="home" style={{ marginBottom: 16 , scrollMarginTop: '110px' }}>🏠 الصفحة الرئيسية</h3>
          <div className="form-group"><label>نص شريط العروض أعلى الموقع (اتركه فارغاً لإخفائه)</label><input value={store.promo_text || ''} onChange={(e) => set('promo_text', e.target.value)} /></div>
          <div className="form-row">
            <div className="form-group"><label>عنوان البانر الرئيسي</label><input value={store.hero_title || ''} onChange={(e) => set('hero_title', e.target.value)} /></div>
            <div className="form-group"><label>النص الفرعي للبانر</label><input value={store.hero_subtitle || ''} onChange={(e) => set('hero_subtitle', e.target.value)} /></div>
          </div>
          {uploadBox('صورة البانر الرئيسية', 'hero_image')}

          <h4 style={{ margin: '18px 0 10px' }}>⭐ بطاقات مميزات المتجر</h4>
          {features.map((f, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <input value={f.icon} onChange={(e) => setFeatures(features.map((x, xi) => (xi === i ? { ...x, icon: e.target.value } : x)))} style={{ width: 76, textAlign: 'center' }} placeholder="أيقونة" />
              <input value={f.title} onChange={(e) => setFeatures(features.map((x, xi) => (xi === i ? { ...x, title: e.target.value } : x)))} style={{ flex: 1, minWidth: 130 }} placeholder="العنوان" />
              <input value={f.desc} onChange={(e) => setFeatures(features.map((x, xi) => (xi === i ? { ...x, desc: e.target.value } : x)))} style={{ flex: 2, minWidth: 180 }} placeholder="الوصف" />
              <button type="button" className="icon-btn" onClick={() => moveFeature(i, -1)}>↑</button>
              <button type="button" className="icon-btn" onClick={() => moveFeature(i, 1)}>↓</button>
              <button type="button" className="icon-btn danger" onClick={() => setFeatures(features.filter((_, xi) => xi !== i))}>✕</button>
            </div>
          ))}
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setFeatures([...features, { icon: '✅', title: '', desc: '' }])}>+ إضافة بطاقة</button>

          <h4 style={{ margin: '18px 0 6px' }}>أقسام الصفحة الرئيسية</h4>
          {toggleRow('قسم الأقسام (تسوق حسب القسم)', 'show_categories_section')}
          {toggleRow('قسم الأكثر مبيعاً', 'show_featured_section')}
          {toggleRow('قسم أحدث المنتجات', 'show_latest_section')}
          {toggleRow('قسم آراء العملاء', 'show_testimonials_section')}
        </div>

        <div className="form-card mb-2">
          <h3 id="payments" style={{ marginBottom: 12 , scrollMarginTop: '110px' }}>💳 الدفع والشحن</h3>
          {toggleRow('الدفع عند الاستلام (COD)', 'enable_cod', 'عند الإيقاف يختفي الخيار من صفحة الدفع ولا يقبله السيرفر')}
          {toggleRow('الدفع بفودافون كاش', 'enable_vodafone', 'يتطلب ضبط رقم المحفظة أعلى، والعميل يرفع صورة الإيصال إلزامياً')}
          <div className="form-group" style={{ marginTop: 12 }}><label>تعليمات الدفع عند الاستلام (تظهر للعميل)</label><input value={store.cod_instructions || ''} onChange={(e) => set('cod_instructions', e.target.value)} /></div>
          <div className="form-group"><label>تعليمات فودافون كاش (تظهر للعميل)</label><input value={store.vodafone_instructions || ''} onChange={(e) => set('vodafone_instructions', e.target.value)} /></div>
          <div className="form-group"><label>شحن مجاني للطلبات من (ج.م) — 0 يعني إيقاف الميزة</label><input type="number" min="0" value={store.free_shipping_threshold || '0'} onChange={(e) => set('free_shipping_threshold', e.target.value)} /></div>
        </div>

        <div className="form-card mb-2">
          <h3 id="whatsapp" style={{ marginBottom: 12 , scrollMarginTop: '110px' }}>💬 إعدادات واتساب والرسائل</h3>
          {toggleRow('الزر العائم لواتساب أسفل الموقع', 'whatsapp_float_enabled')}
          <div className="form-group" style={{ marginTop: 10 }}><label>رسالة الزر العائم والفوتر العامة</label><input value={store.whatsapp_general_message || ''} onChange={(e) => set('whatsapp_general_message', e.target.value)} /></div>
          <div className="form-group">
            <label>قالب رسالة الاستفسار عن منتج</label>
            <textarea rows={4} value={store.product_inquiry_template || ''} onChange={(e) => set('product_inquiry_template', e.target.value)} />
            <p style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>المتغيرات المتاحة: {'{name}'} اسم المنتج — {'{price}'} السعر — {'{link}'} رابط المنتج</p>
          </div>
          <div className="form-group"><label>ملاحظة إضافية تُرفق آخر رسالة الطلب على واتساب (اختياري)</label><textarea rows={2} value={store.order_whatsapp_note || ''} onChange={(e) => set('order_whatsapp_note', e.target.value)} placeholder="مثال: يتم تأكيد الطلب هاتفياً خلال ساعات العمل" /></div>
          <div className="form-group"><label>رسالة إشعار تغيير حالة الطلب على واتساب</label><textarea rows={2} value={store.order_status_whatsapp_template || ''} onChange={(e) => set('order_status_whatsapp_template', e.target.value)} placeholder="عميلنا العزيز، تم تحديث حالة طلبك {order} إلى: {status}" /><p style={{ color: 'var(--muted)', fontSize: '0.82rem', marginTop: 4 }}>المتغيرات: {'{order}'} رقم الطلب — {'{status}'} الحالة الجديدة. تصل للعميل من زر «إشعار العميل» داخل تفاصيل كل طلب.</p></div>
        </div>

        <div className="form-card mb-2">
          <h3 id="pages" style={{ marginBottom: 8 , scrollMarginTop: '110px' }}>📄 محتوى الصفحات الثابتة</h3>
          <div className="alert alert-info">التنسيق: سطر يبدأ بـ «## » = عنوان، وسطر يبدأ بـ «- » = نقطة قائمة، وأي سطر آخر = فقرة.</div>
          {contentArea('صفحة «من نحن»', 'about_content', 9)}
          {contentArea('الأسئلة الشائعة', 'faq_content', 10)}
          {contentArea('مقدمة سياسة الشحن', 'shipping_intro', 6)}
          {contentArea('سياسة الاستبدال والاسترجاع', 'returns_content', 9)}
          {contentArea('سياسة الخصوصية', 'privacy_content', 8)}
          {contentArea('الشروط والأحكام', 'terms_content', 8)}
        </div>

        <div className="form-card mb-2">
          <h3 id="seo" style={{ marginBottom: 16 , scrollMarginTop: '110px' }}>🔍 SEO — ظهور الموقع في جوجل والمشاركة</h3>
          <div className="form-group"><label>عنوان الموقع في نتائج البحث (اتركه فارغاً لاستخدام اسم المتجر)</label><input value={store.seo_title || ''} onChange={(e) => set('seo_title', e.target.value)} /></div>
          <div className="form-group"><label>وصف الموقع في نتائج البحث والمشاركة</label><textarea rows={2} value={store.seo_description || ''} onChange={(e) => set('seo_description', e.target.value)} /></div>
          {uploadBox('صورة المشاركة على واتساب/فيسبوك (OG Image)', 'seo_og_image')}
        </div>

        <div className="form-card mb-2">
          <h3 id="maintenance" style={{ marginBottom: 12 , scrollMarginTop: '110px' }}>🚧 وضع الصيانة</h3>
          {toggleRow('تفعيل وضع الصيانة', 'maintenance_mode', 'يظهر للزوار شاشة «الموقع في الصيانة» بدل المتجر — لوحة التحكم تظل متاحة دائماً')}
          <div className="form-group" style={{ marginTop: 10 }}><label>رسالة الصيانة</label><textarea rows={2} value={store.maintenance_message || ''} onChange={(e) => set('maintenance_message', e.target.value)} /></div>
        </div>

        <button className="btn btn-primary btn-block" style={{ marginBottom: 20 }}>💾 حفظ جميع الإعدادات</button>
      </form>

      <form className="form-card mb-2" onSubmit={saveShipping}>
        <h3 id="shipping" style={{ marginBottom: 8 , scrollMarginTop: '110px' }}>🚚 مصاريف الشحن لكل محافظة</h3>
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

      <div className="form-card mb-2">
        <h3 style={{ marginBottom: 8 }}>💬 آراء العملاء — تُدار من صفحة «آراء العملاء» المستقلة</h3>
        <p style={{ color: 'var(--muted)', marginBottom: 12 }}>تُدار الآراء الظاهرة في الصفحة الرئيسية من صفحة مستقلة:</p>
        <Link href="/admin/testimonials" className="btn btn-green">فتح إدارة آراء العملاء ←</Link>
      </div>

      <form className="form-card" onSubmit={changePassword}>
        <h3 id="password" style={{ marginBottom: 16 , scrollMarginTop: '110px' }}>🔐 تغيير كلمة مرور المدير</h3>
        <div className="form-row">
          <div className="form-group"><label>كلمة المرور الحالية</label><input type="password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} required /></div>
          <div className="form-group"><label>كلمة المرور الجديدة (8 أحرف على الأقل)</label><input type="password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required /></div>
        </div>
        <div className="form-group"><label>تأكيد كلمة المرور الجديدة</label><input type="password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} required /></div>
        <button className="btn btn-green">تغيير كلمة المرور</button>
      </form>
    </div>
  );
}
