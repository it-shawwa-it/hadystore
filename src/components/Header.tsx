'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useCart } from '@/lib/cart';
import { useFavorites } from '@/lib/favorites';
import { money } from '@/lib/format';
import Logo from './Logo';

export default function Header({ settings }: { settings?: Record<string, string> }) {
  const { count, setOpen } = useCart();
  const { count: favCount } = useFavorites();
  const router = useRouter();
  const [q, setQ] = useState('');
  const [menu, setMenu] = useState(false);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // اقتراحات بحث فورية أثناء الكتابة
  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) { setSuggestions([]); return; }
    const timer = setTimeout(() => {
      fetch(`/api/products?search=${encodeURIComponent(term)}&limit=6`)
        .then((r) => r.json())
        .then((data) => { setSuggestions(Array.isArray(data) ? data : []); setSuggestOpen(true); })
        .catch(() => {});
    }, 250);
    return () => clearTimeout(timer);
  }, [q]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSuggestOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSuggestOpen(false);
    router.push(`/products?search=${encodeURIComponent(q)}`);
    setMenu(false);
  };

  const links = [
    { href: '/', label: 'الرئيسية' },
    { href: '/products', label: 'المنتجات' },
    { href: '/track', label: 'تتبع طلبك' },
    { href: '/favorites', label: 'المفضلة' },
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
            <div className="search-wrap" ref={searchRef}>
              <form className="search-box" onSubmit={submitSearch}>
                <span>🔍</span>
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  onFocus={() => { if (q.trim().length >= 2) setSuggestOpen(true); }}
                  placeholder="ابحث عن منتج..."
                  aria-label="بحث عن منتج"
                />
              </form>
              {suggestOpen && q.trim().length >= 2 && (
                <div className="search-suggest">
                  {suggestions.length > 0 ? suggestions.map((p: any) => (
                    <Link
                      key={p.id}
                      href={`/products/${p.slug}`}
                      className="suggest-item"
                      onClick={() => { setSuggestOpen(false); setQ(''); setMenu(false); }}
                    >
                      <img src={p.images?.[0]?.url || '/placeholder.svg'} alt="" />
                      <span className="s-name" style={{ flex: 1 }}>{p.name}</span>
                      <span className="s-price">{money(p.price)}</span>
                    </Link>
                  )) : (
                    <div className="suggest-empty">لا توجد نتائج مطابقة لبحثك</div>
                  )}
                </div>
              )}
            </div>
            <Link href="/favorites" className="header-fav" aria-label="المفضلة">
              ❤️ <span>المفضلة</span>
              {favCount > 0 && <span className="cart-count">{favCount}</span>}
            </Link>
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
