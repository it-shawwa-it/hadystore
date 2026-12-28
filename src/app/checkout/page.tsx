'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/lib/cart';
import { useToast } from '@/lib/toast';
import { GOVERNORATES } from '@/lib/data';
import { money, isEgyptianPhone, normalizePhone } from '@/lib/format';
import WhatsAppIcon from '@/components/WhatsAppIcon';

export default function CheckoutPage() {
  const { items, subtotal, clear } = useCart();
  const toast = useToast();
  const router = useRouter();
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [governorate, setGovernorate] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [payment, setPayment] = useState<'cod' | 'vodafone'>('cod');
  const [senderPhone, setSenderPhone] = useState('');
  const [receipt, setReceipt] = useState<{ data: string; mime: string; preview: string } | null>(null);
  const [couponInput, setCouponInput] = useState('');
  const [coupon, setCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch('/api/settings').then((r) => r.json()).then(setSettings).catch(() => {});
    try {
      const saved = JSON.parse(localStorage.getItem('hadi-customer') || '{}');
      if (saved.name) setName(saved.name);
      if (saved.phone) setPhone(saved.phone);
    } catch {}
  }, []);

  useEffect(() => {
    if (!Object.keys(settings).length) return;
    if (settings.enable_cod === '0' && settings.enable_vodafone !== '0') setPayment('vodafone');
    else if (settings.enable_vodafone === '0' && payment === 'vodafone') setPayment('cod');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings]);

  const shippingBase = useMemo(() => {
    if (!governorate) return 0;
    const v = settings[`shipping:${governorate}`];
    if (v !== undefined) return Number(v) || 0;
    return GOVERNORATES.find((g) => g.name === governorate)?.shipping ?? 0;
  }, [governorate, settings]);

  const discount = coupon?.discount || 0;
  const freeThreshold = Number(settings.free_shipping_threshold || 0);
  const shipping = freeThreshold > 0 && subtotal - discount >= freeThreshold ? 0 : shippingBase;
  const total = Math.max(0, subtotal - discount) + shipping;
  const vodafoneNumber = settings.vodafone_number || '';
  const enableCod = settings.enable_cod !== '0';
  const enableVodafone = settings.enable_vodafone !== '0';

  const applyCoupon = async () => {
    setCouponMsg('');
    const res = await fetch('/api/coupons/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: couponInput, subtotal }),
    });
    const data = await res.json();
    if (data.ok) {
      setCoupon({ code: data.code, discount: data.discount });
      setCouponMsg(`تم تطبيق الخصم: -${money(data.discount)}`);
      toast('تم تطبيق كود الخصم بنجاح');
    } else {
      setCoupon(null);
      setCouponMsg(data.error || 'كود الخصم غير صحيح');
    }
  };

  const onReceipt = (file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast('من فضلك اختر صورة الإيصال', 'error'); return; }
    if (file.size > 2 * 1024 * 1024) { toast('حجم الصورة يتجاوز 2 ميجابايت', 'error'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const data = result.split(',')[1] || '';
      setReceipt({ data, mime: file.type, preview: result });
    };
    reader.readAsDataURL(file);
  };

  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText(vodafoneNumber);
      toast('تم نسخ رقم فودافون كاش');
    } catch {
      toast('تعذّر النسخ التلقائي — انسخ الرقم يدوياً', 'error');
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!items.length) return setError('السلة فارغة');
    if (!name.trim()) return setError('من فضلك أدخل الاسم الكامل');
    if (!isEgyptianPhone(normalizePhone(phone))) return setError('رقم الهاتف غير صحيح — يجب أن يكون رقماً مصرياً (11 رقماً يبدأ بـ 01)');
    if (!governorate) return setError('من فضلك اختر المحافظة');
    if (!address.trim()) return setError('من فضلك أدخل العنوان بالتفصيل');
    if (payment === 'cod' && settings.enable_cod === '0') return setError('الدفع عند الاستلام غير متاح حالياً — اختر فودافون كاش');
    if (payment === 'vodafone') {
      if (settings.enable_vodafone === '0') return setError('الدفع بفودافون كاش غير متاح حالياً — اختر الدفع عند الاستلام');
      if (!vodafoneNumber) return setError('رقم فودافون كاش غير مضبوط من المتجر حالياً — اختر الدفع عند الاستلام');
      if (!isEgyptianPhone(normalizePhone(senderPhone))) return setError('من فضلك أدخل رقم الهاتف المحوّل منه بشكل صحيح');
      if (!receipt) return setError('من فضلك ارفع صورة إيصال التحويل');
    }
    setLoading(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: name,
          phone,
          governorate,
          address,
          notes,
          paymentMethod: payment,
          senderPhone: payment === 'vodafone' ? senderPhone : undefined,
          couponCode: coupon?.code,
          receiptBase64: receipt?.data,
          receiptMime: receipt?.mime,
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity, size: i.size, color: i.color })),
        }),
      });
      const data = await res.json();
      if (!data.ok) {
        setError(data.error || 'حدث خطأ أثناء تأكيد الطلب');
        setLoading(false);
        return;
      }
      try {
        localStorage.setItem('hadi-customer', JSON.stringify({ name, phone }));
        localStorage.setItem('hadi-last-order', JSON.stringify({ orderNumber: data.orderNumber, phone }));
      } catch {}
      clear();
      if (data.whatsapp) window.open(data.whatsapp, '_blank');
      router.push(`/success?order=${encodeURIComponent(data.orderNumber)}`);
    } catch {
      setError('تعذّر الاتصال بالخادم — حاول مرة أخرى');
      setLoading(false);
    }
  };

  if (!items.length) {
    return (
      <div className="container">
        <div className="empty-cart form-card" style={{ marginTop: 32 }}>
          <div className="big">🛒</div>
          <p>سلتك فارغة — أضف منتجات أولاً ثم عد لإتمام الطلب</p>
          <Link href="/products" className="btn btn-green mt-2">تصفح المنتجات</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-head">
        <h1 className="section-title">إتمام الطلب</h1>
        <p className="section-sub">أدخل بياناتك وسيتم تأكيد الطلب فوراً</p>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      <form onSubmit={submit}>
        <div className="checkout-grid">
          <div>
            <div className="form-card mb-2">
              <h3 style={{ marginBottom: 16 }}>بيانات العميل</h3>
              <div className="form-row">
                <div className="form-group">
                  <label>الاسم الكامل *</label>
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder="مثال: أحمد محمد علي" required />
                </div>
                <div className="form-group">
                  <label>رقم الهاتف *</label>
                  <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01xxxxxxxxx" inputMode="tel" required />
                </div>
              </div>
              <div className="form-group">
                <label>المحافظة *</label>
                <select value={governorate} onChange={(e) => setGovernorate(e.target.value)} required>
                  <option value="">اختر المحافظة</option>
                  {GOVERNORATES.map((g) => {
                    const fee = settings[`shipping:${g.name}`] !== undefined ? Number(settings[`shipping:${g.name}`]) : g.shipping;
                    return <option key={g.name} value={g.name}>{g.name} — شحن {money(fee)}</option>;
                  })}
                </select>
              </div>
              <div className="form-group">
                <label>العنوان بالتفصيل *</label>
                <textarea value={address} onChange={(e) => setAddress(e.target.value)} rows={2} placeholder="المحافظة، المدينة، الحي، الشارع، رقم العمارة، علامة مميزة..." required />
              </div>
              <div className="form-group">
                <label>ملاحظات (اختياري)</label>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="أي ملاحظات إضافية للتوصيل أو الطلب" />
              </div>
            </div>

            <div className="form-card">
              <h3 style={{ marginBottom: 16 }}>💳 طريقة الدفع</h3>
              {enableCod && (
              <label className={`pay-option ${payment === 'cod' ? 'active' : ''}`}>
                <input type="radio" name="pay" checked={payment === 'cod'} onChange={() => setPayment('cod')} />
                <span>
                  <h4>💵 الدفع عند الاستلام</h4>
                  <p>{settings.cod_instructions || 'ادفع نقداً للمندوب عند استلام طلبك'}</p>
                </span>
              </label>
              )}
              {enableVodafone && (
              <label className={`pay-option ${payment === 'vodafone' ? 'active' : ''}`}>
                <input type="radio" name="pay" checked={payment === 'vodafone'} onChange={() => setPayment('vodafone')} />
                <span style={{ flex: 1 }}>
                  <h4>📱 فودافون كاش</h4>
                  <p>{settings.vodafone_instructions || 'حوّل المبلغ إلى رقم المحفظة التالي ثم ارفع صورة الإيصال'}</p>
                  {vodafoneNumber ? (
                    <span className="copy-row">
                      <code dir="ltr">{vodafoneNumber}</code>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={(e) => { e.preventDefault(); copyNumber(); }}>📋 نسخ الرقم</button>
                    </span>
                  ) : (
                    <span className="form-error">رقم فودافون كاش غير مضبوط من المتجر حالياً</span>
                  )}
                </span>
              </label>
              )}
              {payment === 'vodafone' && enableVodafone && vodafoneNumber && (
                <>
                  <div className="form-group">
                    <label>رقم الهاتف المحوّل منه *</label>
                    <input value={senderPhone} onChange={(e) => setSenderPhone(e.target.value)} placeholder="01xxxxxxxxx" inputMode="tel" required />
                    <p style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>الرقم الذي حوّلت منه المبلغ (فودافون كاش)</p>
                  </div>
                  <div className="form-group">
                    <label>صورة إيصال التحويل *</label>
                    <div className="upload-box" onClick={() => fileRef.current?.click()}>
                      {receipt ? (
                        <>
                          <img src={receipt.preview} alt="إيصال التحويل" />
                          <p>اضغط لتغيير الصورة</p>
                        </>
                      ) : (
                        <p>📷 اضغط لرفع صورة الإيصال (Screenshot)</p>
                      )}
                    </div>
                    <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => onReceipt(e.target.files?.[0] || null)} />
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="form-card">
            <h3 style={{ marginBottom: 12 }}>ملخص الطلب</h3>
            {items.map((i) => (
              <div key={`${i.productId}-${i.size || ''}-${i.color || ''}`} className="summary-row">
                <span>{i.name} × {i.quantity}{i.size || i.color ? ` (${[i.size, i.color].filter(Boolean).join(' / ')})` : ''}</span>
                <strong>{money(i.price * i.quantity)}</strong>
              </div>
            ))}
            <div className="form-group mt-2">
              <label>كود الخصم</label>
              <div className="coupon-row">
                <input value={couponInput} onChange={(e) => setCouponInput(e.target.value)} placeholder="HADI10" />
                <button type="button" className="btn btn-green btn-sm" onClick={applyCoupon}>تطبيق</button>
              </div>
              {couponMsg && <p className={coupon ? 'coupon-ok' : 'form-error'}>{couponMsg}</p>}
            </div>
            <div className="summary-row"><span>المجموع الفرعي</span><span>{money(subtotal)}</span></div>
            {discount > 0 && <div className="summary-row" style={{ color: 'var(--success)' }}><span>الخصم ({coupon?.code})</span><span>-{money(discount)}</span></div>}
            <div className="summary-row"><span>الشحن</span><span>{governorate ? (shipping === 0 ? 'مجاني' : money(shipping)) : 'اختر المحافظة'}</span></div>
            <div className="summary-row summary-total"><span>الإجمالي</span><span>{money(total)}</span></div>
            <button className="btn btn-primary btn-block mt-2" type="submit" disabled={loading}>
              {loading ? <><span className="spinner" /> جاري تأكيد الطلب...</> : '✅ تأكيد الطلب'}
            </button>
            <p style={{ display: 'flex', gap: 8, alignItems: 'center', color: 'var(--muted)', fontSize: '0.88rem', marginTop: 12 }}>
              <WhatsAppIcon size={18} /> بعد التأكيد سيُفتح واتساب تلقائياً بإرسال تفاصيل طلبك إلى المتجر
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
