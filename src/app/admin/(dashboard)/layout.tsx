'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useToast } from '../../../lib/toast';
import Logo from '../../../components/Logo';

const LINKS = [
  { href: '/admin', label: '📊 الإحصائيات' },
  { href: '/admin/products', label: '📦 المنتجات' },
  { href: '/admin/categories', label: '🗂️ الأقسام' },
  { href: '/admin/orders', label: '🧾 الطلبات' },
  { href: '/admin/coupons', label: '🎟️ الكوبونات' },
  { href: '/admin/testimonials', label: '💬 آراء العملاء' },
  { href: '/admin/subscribers', label: '✉️ المشتركون' },
  { href: '/admin/team', label: '👥 فريق العمل' },
  { href: '/admin/settings', label: '⚙️ الإعدادات' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [settings, setSettings] = useState<Record<string, string>>({});

  useEffect(() => {
    fetch('/api/admin/me')
      .then(async (r) => {
        if (r.status === 401) { router.replace('/admin/login'); return null; }
        return r.json();
      })
      .then((d) => { if (d?.email) setEmail(d.email); })
      .catch(() => {});
    fetch('/api/admin/settings')
      .then((r) => (r.ok ? r.json() : {}))
      .then(setSettings)
      .catch(() => {});
  }, [router]);

  const logout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' }).catch(() => {});
    toast('تم تسجيل الخروج');
    router.push('/admin/login');
    router.refresh();
  };

  const isActive = (href: string) => (href === '/admin' ? pathname === '/admin' : pathname.startsWith(href));

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <Link href="/admin" style={{ padding: '4px 10px 16px' }} aria-label="لوحة التحكم">
          <Logo settings={settings} variant="light" size={40} />
        </Link>
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className={isActive(l.href) ? 'active' : ''}>{l.label}</Link>
        ))}
        <Link href="/" target="_blank">🌐 عرض المتجر</Link>
        <div style={{ flex: 1 }} />
        {email && <p style={{ padding: '6px 12px', fontSize: '0.8rem', color: '#94a3b8' }} dir="ltr">{email}</p>}
        <button onClick={logout}>🚪 تسجيل الخروج</button>
      </aside>
      <main className="admin-main">{children}</main>
    </div>
  );
}
