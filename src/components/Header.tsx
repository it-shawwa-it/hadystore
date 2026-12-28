'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useCart } from '@/lib/cart';
import Logo from './Logo';

export default function Header({ settings }: { settings?: Record<string, string> }) {
  const { count, setOpen } = useCart();
  const router = useRouter();
  const [q, setQ] = useState('');
  const [menu, setMenu] = useState(false);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/products?search=${encodeURIComponent(q)}`);
    setMenu(false);
  };

  const links = [
    { href: '/', label: 'الرئيسية' },
    { href: '/products', label: 'المنتجات' },
    { href: '/track', label: 'تتبع طلبك' },
    { href: '/about', label: 'من نحن' },
    { href: '/contact', label: 'تواصل معنا' },
  ];

  return (
    <header className="header">
      <div className="container">
        <div className="header-inner">
          <Link href="/" aria-label={settings?.store_name || 'الهادي ستور'}>
            <Logo settings={settings} size={44} />
          </Link>
          <nav className="nav">
            {links.map((l) => (
              <Link key={l.href} href={l.href}>{l.label}</Link>
            ))}
          </nav>
          <div className="header-actions">
            <form className="search-box" onSubmit={submitSearch}>
              <span>🔍</span>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث عن منتج..." />
            </form>
            <button className="cart-btn" onClick={() => setOpen(true)}>
              🛒 السلة <span className="cart-count">{count}</span>
            </button>
            <button className="menu-btn" onClick={() => setMenu(!menu)} aria-label="القائمة">☰</button>
          </div>
        </div>
        <nav className={`mobile-nav ${menu ? 'open' : ''}`}>
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setMenu(false)}>{l.label}</Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
