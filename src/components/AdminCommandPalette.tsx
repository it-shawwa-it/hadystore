'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminFetch } from '@/lib/adminApi';

type Item = { label: string; hint: string; action: () => void };

const PAGES: { href: string; label: string; hint: string }[] = [
  { href: '/admin', label: '📊 الإحصائيات ونظرة عامة', hint: 'لوحة التحكم' },
  { href: '/admin/products', label: '📦 المنتجات', hint: 'إضافة وتعديل المنتجات' },
  { href: '/admin/categories', label: '🗂️ الأقسام', hint: 'أقسام المتجر' },
  { href: '/admin/orders', label: '🧾 الطلبات', hint: 'طلبات العملاء' },
  { href: '/admin/orders?status=pending', label: '🔔 الطلبات الجديدة (بانتظار التأكيد)', hint: 'طلبات جديدة' },
  { href: '/admin/coupons', label: '🎟️ الكوبونات', hint: 'أكواد الخصم' },
  { href: '/admin/testimonials', label: '💬 آراء العملاء', hint: 'تقييمات العملاء' },
  { href: '/admin/subscribers', label: '✉️ المشتركون في النشرة البريدية', hint: 'قائمة البريد' },
  { href: '/admin/team', label: '👥 فريق العمل', hint: 'المديرون وروابط كلمة المرور' },
  { href: '/admin/settings', label: '⚙️ الإعدادات الكاملة', hint: 'محتوى المتجر والدفع والشحن' },
];

export default function AdminCommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [results, setResults] = useState<Item[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // فتح/إغلاق بلوحة المفاتيح: Ctrl+K أو Cmd+K
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 30);
    else { setQ(''); setResults([]); }
  }, [open]);

  // بحث فوري: صفحات ثابتة + منتجات + طلبات
  useEffect(() => {
    if (!open) return;
    const term = q.trim();
    if (term.length < 1) { setResults(PAGES.map((p) => ({ label: p.label, hint: p.hint, action: () => router.push(p.href) }))); return; }
    let cancelled = false;
    setLoading(true);
    const timer = setTimeout(async () => {
      const items: Item[] = PAGES.filter((p) => p.label.includes(term) || p.hint.includes(term))
        .map((p) => ({ label: p.label, hint: p.hint, action: () => router.push(p.href) }));
      try {
        const [products, orders] = await Promise.all([
          adminFetch('/api/admin/products').catch(() => []),
          adminFetch(`/api/admin/orders?search=${encodeURIComponent(term)}`).catch(() => []),
        ]);
        if (cancelled) return;
        (Array.isArray(products) ? products : []).filter((p: any) => String(p.name || '').includes(term)).slice(0, 5).forEach((p: any) =>
          items.push({ label: `📦 ${p.name}`, hint: `منتج — مخزون ${p.stock}`, action: () => router.push('/admin/products') }),
        );
        (Array.isArray(orders) ? orders : []).slice(0, 5).forEach((o: any) =>
          items.push({ label: `🧾 طلب ${o.orderNumber} — ${o.customerName}`, hint: `طلب — ${o.status}`, action: () => router.push('/admin/orders') }),
        );
      } catch {}
      if (!cancelled) { setResults(items); setLoading(false); }
    }, 200);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [q, open, router]);

  if (!open) return null;

  const run = (item: Item) => { setOpen(false); item.action(); };

  return (
    <div
      onClick={() => setOpen(false)}
      style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)', zIndex: 300, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: '12vh' }}
      role="dialog" aria-label="بحث سريع في لوحة التحكم"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ width: 'min(560px, 92vw)', background: '#fff', borderRadius: 16, overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,0.35)' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 14px', borderBottom: '1px solid var(--border)' }}>
          <span>🔍</span>
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && results[0]) run(results[0]); }}
            placeholder="ابحث في الصفحات والمنتجات والطلبات... (Enter للأول نتيجة)"
            style={{ flex: 1, border: 'none', outline: 'none', fontSize: '1rem' }}
            aria-label="بحث سريع"
          />
          <kbd style={{ fontSize: '0.75rem', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 6, padding: '2px 7px' }}>Esc</kbd>
        </div>
        <div style={{ maxHeight: 380, overflowY: 'auto' }}>
          {loading && <div style={{ padding: 14, color: 'var(--muted)' }}>جاري البحث...</div>}
          {!loading && results.length === 0 && <div style={{ padding: 14, color: 'var(--muted)' }}>لا توجد نتائج مطابقة</div>}
          {results.map((r, i) => (
            <button
              key={i}
              onClick={() => run(r)}
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, width: '100%', textAlign: 'start', padding: '11px 14px', borderBottom: '1px solid var(--border)', background: 'transparent' }}
            >
              <span style={{ fontWeight: 600 }}>{r.label}</span>
              <span style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>{r.hint}</span>
            </button>
          ))}
        </div>
        <div style={{ padding: '8px 14px', fontSize: '0.78rem', color: 'var(--muted)', background: 'var(--bg)' }}>
          تلميح: اضغط <kbd>Ctrl + K</kbd> في أي صفحة باللوحة لفتح هذا البحث السريع
        </div>
      </div>
    </div>
  );
}
