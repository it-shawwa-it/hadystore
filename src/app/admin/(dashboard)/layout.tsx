'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useToast } from '../../../lib/toast';

const LINKS = [
  { href: '/admin', label: '📊 الإحصائيات' },
  { href: '/admin/products', label: '📦 المنتجات' },
  { href: '/admin/categories', label: '🗂️ الأقسام' },
  { href: '/admin/orders', label: '🧾 الطلبات' },
  { href: '/admin/coupons', label: '🎟️ الكوبونات' },
  { href: '/admin/settings', label: '⚙️ الإعدادات' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState('');

  useEffect(() => {
    fetch('/api/admin/me')
      .then(async (r) => {
        if (r.status === 401) { router.replace('/admin/login'); return null; }
        return r.json();
      })
      .then((d) => { if (d?.email) setEmail(d.email); })
      .catch(() => {});
  }, [router]);

  const logout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' }).catch(() => {});
    toast('تم تسجيل الخروج');
    router.push('/admin/login');
    router.refresh();
  };

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <Link href="/admin" className="logo">🛍️ الهادي ستور</Link>
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className={pathname === l.href ? 'active' : ''}>{l.label}</Link>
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
