'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useToast } from '@/lib/toast';
import WhatsAppIcon from './WhatsAppIcon';
import Logo from './Logo';
import { whatsappLink } from '@/lib/whatsapp';

function FacebookIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5H16V4.9c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4V11H7.5v3h2.3v7h3.7z" />
    </svg>
  );
}
function InstagramIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}
function YoutubeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="2.5" y="6" width="19" height="12" rx="3.5" />
      <polygon points="10,9.3 15.5,12 10,14.7" fill="currentColor" stroke="none" />
    </svg>
  );
}
function TiktokIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 18V6l10-2v11" />
      <circle cx="6.5" cy="18" r="2.5" />
      <circle cx="16.5" cy="15" r="2.5" />
    </svg>
  );
}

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
    const data = await res.json().catch(() => ({}));
    if (data.ok) {
      toast('تم الاشتراك بنجاح! ستصلك أحدث العروض');
      setEmail('');
    } else {
      toast(data.error || 'حدث خطأ', 'error');
    }
  };

  const generalMsg = settings.whatsapp_general_message || 'مرحباً الهادي ستور، أريد الاستفسار عن منتج';
  const wa = settings.whatsapp_number ? whatsappLink(settings.whatsapp_number, generalMsg) : null;

  const socials = [
    { url: settings.facebook_url, label: 'فيسبوك', Icon: FacebookIcon },
    { url: settings.instagram_url, label: 'انستقرام', Icon: InstagramIcon },
    { url: settings.tiktok_url, label: 'تيك توك', Icon: TiktokIcon },
    { url: settings.youtube_url, label: 'يوتيوب', Icon: YoutubeIcon },
  ].filter((s) => s.url && s.url.trim());

  const pays: string[] = [];
  if (settings.enable_cod !== '0') pays.push('الدفع عند الاستلام');
  if (settings.enable_vodafone !== '0') pays.push('فودافون كاش');

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Logo settings={settings} variant="light" size={48} />
            <p style={{ marginTop: 14 }}>
              {settings.footer_about || 'متجرك الموثوق للمفروشات والملابس والأدوات المنزلية — جودة عالية وأسعار منافسة وتوصيل لجميع المحافظات.'}
            </p>
            {settings.store_address && <p style={{ marginTop: 8 }}>📍 {settings.store_address}</p>}
            {socials.length > 0 && (
              <div className="socials">
                {socials.map(({ url, label, Icon }) => (
                  <a key={label} href={url} target="_blank" rel="noreferrer" aria-label={label} title={label}>
                    <Icon />
                  </a>
                ))}
              </div>
            )}
          </div>
          <div>
            <h4>روابط سريعة</h4>
            <Link href="/products">المنتجات</Link>
            <Link href="/track">تتبع طلبك</Link>
            <Link href="/favorites">المفضلة ❤️</Link>
            <Link href="/about">من نحن</Link>
            <Link href="/contact">تواصل معنا</Link>
            <Link href="/faq">الأسئلة الشائعة</Link>
          </div>
          <div>
            <h4>سياسات المتجر</h4>
            <Link href="/shipping-policy">سياسة الشحن</Link>
            <Link href="/returns">الاستبدال والاسترجاع</Link>
            <Link href="/privacy">سياسة الخصوصية</Link>
            <Link href="/terms">الشروط والأحكام</Link>
          </div>
          <div>
            <h4>تواصل معنا</h4>
            {settings.store_phone && <p>📞 {settings.store_phone}</p>}
            {settings.store_email && <p>✉️ {settings.store_email}</p>}
            {settings.contact_hours && <p style={{ marginTop: 6 }}>{settings.contact_hours}</p>}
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
          © {new Date().getFullYear()} {settings.store_name || 'الهادي ستور'} — جميع الحقوق محفوظة{pays.length > 0 && ` | ${pays.join(' أو ')}`}
        </div>
      </div>
    </footer>
  );
}
