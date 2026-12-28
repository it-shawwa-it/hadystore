'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useToast } from '@/lib/toast';
import WhatsAppIcon from './WhatsAppIcon';
import { whatsappLink } from '@/lib/whatsapp';

export default function Footer({ settings }: { settings: Record<string, string> }) {
  const toast = useToast();
  const [email, setEmail] = useState('');

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    if (data.ok) {
      toast('تم الاشتراك بنجاح! ستصلك أحدث العروض');
      setEmail('');
    } else {
      toast(data.error || 'حدث خطأ', 'error');
    }
  };

  const wa = settings.whatsapp_number
    ? whatsappLink(settings.whatsapp_number, 'مرحباً الهادي ستور، أريد الاستفسار عن منتج')
    : null;

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h4>🛍️ {settings.store_name || 'الهادي ستور'}</h4>
            <p>متجرك الموثوق للمفروشات والملابس والأدوات المنزلية — جودة عالية وأسعار منافسة وتوصيل لجميع المحافظات.</p>
            {settings.store_address && <p style={{ marginTop: 8 }}>📍 {settings.store_address}</p>}
          </div>
          <div>
            <h4>روابط سريعة</h4>
            <Link href="/products">المنتجات</Link>
            <Link href="/track">تتبع طلبك</Link>
            <Link href="/about">من نحن</Link>
            <Link href="/contact">تواصل معنا</Link>
          </div>
          <div>
            <h4>سياسات المتجر</h4>
            <Link href="/shipping-policy">سياسة الشحن</Link>
            <Link href="/returns">الاستبدال والاسترجاع</Link>
          </div>
          <div>
            <h4>تواصل معنا</h4>
            {settings.store_phone && <p>📞 {settings.store_phone}</p>}
            {settings.store_email && <p>✉️ {settings.store_email}</p>}
            {wa && (
              <a href={wa} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
                <WhatsAppIcon size={20} /> واتساب
              </a>
            )}
            <form className="newsletter" onSubmit={subscribe}>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="بريدك الإلكتروني للعروض" />
              <button className="btn btn-primary btn-sm" type="submit">اشترك</button>
            </form>
          </div>
        </div>
        <div className="footer-bottom">
          © {new Date().getFullYear()} {settings.store_name || 'الهادي ستور'} — جميع الحقوق محفوظة | الدفع عند الاستلام أو فودافون كاش
        </div>
      </div>
    </footer>
  );
}
