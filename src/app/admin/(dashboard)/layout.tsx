'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useToast } from '../../../lib/toast';
import Logo from '../../../components/Logo';
import AdminCommandPalette from '../../../components/AdminCommandPalette';
import { adminFetch, clearAdminToken } from '../../../lib/adminApi';

const LINKS = [
  { href: '/admin', label: '📊 الإحصائيات' },
  { href: '/admin/products', label: '📦 المنتجات' },
  { href: '/admin/categories', label: '🗂️ الأقسام' },
  { href: '/admin/orders', label: '🧾 الطلبات' },
  { href: '/admin/coupons', label: '🎟️ الكوبونات' },
  { href: '/admin/testimonials', label: '💬 آراء العملاء' },
  { href: '/admin/messages', label: '✉️ رسائل العملاء' },
  { href: '/admin/reviews', label: '⭐ تقييمات المنتجات' },
  { href: '/admin/media', label: '🖼️ مكتبة الوسائط' },
  { href: '/admin/subscribers', label: '✉️ المشتركون' },
  { href: '/admin/team', label: '👥 فريق العمل' },
  { href: '/admin/settings', label: '⚙️ الإعدادات' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [settings, setSettings] = useState<Record<string, string>>({});

  useEffect(() => {
    // adminFetch يرفق توكن Bearer احتياطياً ويحوّل لصفحة الدخول عند 401
    adminFetch('/api/admin/me')
      .then((d) => { if (d?.email) setEmail(d.email); })
      .catch(() => {});
    adminFetch('/api/admin/settings').then(setSettings).catch(() => {});
  }, []);

  const [pendingCount, setPendingCount] = useState(0);
  const [unreadMsg, setUnreadMsg] = useState(0);
  const [pendingReviews, setPendingReviews] = useState(0);
  useEffect(() => {
    let alive = true;
    const tick = () =>
      adminFetch('/api/admin/stats')
        .then((d) => { if (alive) { setPendingCount(Number(d?.newOrders || 0)); setUnreadMsg(Number(d?.unreadMessages || 0)); setPendingReviews(Number(d?.pendingReviews || 0)); } })
        .catch(() => {});
    tick();
    const t = setInterval(tick, 30000);
    return () => { alive = false; clearInterval(t); };
  }, []);

  const logout = async () => {
    clearAdminToken();
    await fetch('/api/admin/logout', { method: 'POST' }).catch(() => {});
    toast('تم تسجيل الخروج');
    // تنقّل كامل حتى تُمسح الجلسة ولا تعلق الصفحة داخل أي إطار معاينة
    window.location.href = '/admin/login';
  };

  const isActive = (href: string) => (href === '/admin' ? pathname === '/admin' : pathname.startsWith(href));

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <Link href="/admin" style={{ padding: '4px 10px 16px' }} aria-label="لوحة التحكم">
          <Logo settings={settings} variant="light" size={40} />
        </Link>
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className={isActive(l.href) ? 'active' : ''}>
            {l.label}
            {l.href === '/admin/orders' && pendingCount > 0 && (
              <span style={{ background: 'var(--danger)', color: '#fff', borderRadius: 999, padding: '1px 8px', fontSize: '0.75rem', marginInlineStart: 8 }}>{pendingCount} جديد</span>
            )}
            {l.href === '/admin/messages' && unreadMsg > 0 && (
              <span style={{ background: 'var(--danger)', color: '#fff', borderRadius: 999, padding: '1px 8px', fontSize: '0.75rem', marginInlineStart: 8 }}>{unreadMsg} جديد</span>
            )}
            {l.href === '/admin/reviews' && pendingReviews > 0 && (
              <span style={{ background: 'var(--accent)', color: '#fff', borderRadius: 999, padding: '1px 8px', fontSize: '0.75rem', marginInlineStart: 8 }}>{pendingReviews} للمراجعة</span>
            )}
          </Link>
        ))}
        <Link href="/" target="_blank">🌐 عرض المتجر</Link>
        <div style={{ flex: 1 }} />
        {email && <p style={{ padding: '6px 12px', fontSize: '0.8rem', color: '#94a3b8' }} dir="ltr">{email}</p>}
        <button onClick={logout}>🚪 تسجيل الخروج</button>
      </aside>
      <main className="admin-main">{children}</main>
      <AdminCommandPalette />
    </div>
  );
}
