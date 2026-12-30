'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useToast } from '@/lib/toast';
import { formatDate } from '@/lib/format';

export type ReviewLike = { id: number; name: string; rating: number; text: string; createdAt: string };

function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span aria-label={`${value} من 5 نجوم`} style={{ fontSize: size, letterSpacing: 1 }}>
      {'⭐'.repeat(Math.max(0, Math.min(5, Math.round(value))))}
      {'☆'.repeat(Math.max(0, 5 - Math.round(value)))}
    </span>
  );
}

export default function ProductReviews({
  productId,
  reviews,
  avg,
  count,
}: {
  productId: number;
  reviews: ReviewLike[];
  avg: number;
  count: number;
}) {
  const toast = useToast();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, name, phone, rating, text }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'تعذّر إرسال التقييم');
      setDone(true);
      setName('');
      setPhone('');
      setText('');
      setRating(5);
      toast('شكراً! تم استلام تقييمك وسيظهر بعد مراجعته');
    } catch (err: any) {
      toast(err.message || 'تعذّر الاتصال — حاول مرة أخرى', 'error');
    }
    setSending(false);
  };

  return (
    <section className="section" id="reviews">
      <h2 className="section-title">⭐ تقييمات العملاء</h2>
      {count > 0 ? (
        <p className="section-sub" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <Stars value={avg} size={20} />
          <strong>{avg} من 5</strong>
          <span>({count} تقييم)</span>
        </p>
      ) : (
        <p className="section-sub">لا توجد تقييمات بعد — كن أول من يقيّم هذا المنتج</p>
      )}

      {reviews.length > 0 && (
        <div style={{ display: 'grid', gap: 12, marginBottom: 28 }}>
          {reviews.map((r) => (
            <article key={r.id} className="form-card" style={{ margin: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                <strong>{r.name}</strong>
                <span style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>{formatDate(r.createdAt)}</span>
              </div>
              <div style={{ margin: '4px 0' }}><Stars value={r.rating} /></div>
              <p style={{ lineHeight: 1.9 }}>{r.text}</p>
            </article>
          ))}
        </div>
      )}

      <div className="form-card" style={{ maxWidth: 620 }}>
        <h3 style={{ marginBottom: 14 }}>✍️ شاركنا رأيك في المنتج</h3>
        {done ? (
          <div className="alert alert-success" style={{ margin: 0 }}>
            ✅ تم استلام تقييمك بنجاح — سيظهر هنا بعد مراجعته من إدارة المتجر.
          </div>
        ) : (
          <form onSubmit={submit}>
            <div className="form-group">
              <label>تقييمك *</label>
              <div style={{ display: 'flex', gap: 4 }} role="radiogroup" aria-label="عدد النجوم">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n)}
                    aria-checked={rating === n}
                    role="radio"
                    style={{ fontSize: '1.7rem', background: 'none', lineHeight: 1, opacity: rating >= n ? 1 : 0.35 }}
                    aria-label={`${n} نجوم`}
                  >
                    ⭐
                  </button>
                ))}
                <span style={{ alignSelf: 'center', color: 'var(--muted)', fontSize: '0.9rem' }}>{rating} من 5</span>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>الاسم *</label>
                <input value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />
              </div>
              <div className="form-group">
                <label>رقم الهاتف (اختياري)</label>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="01xxxxxxxxx" />
              </div>
            </div>
            <div className="form-group">
              <label>رأيك في المنتج *</label>
              <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} required placeholder="احكِ لنا تجربتك مع المنتج..." />
            </div>
            <button className="btn btn-primary" disabled={sending}>
              {sending ? <><span className="spinner" /> جاري الإرسال...</> : 'نشر التقييم'}
            </button>
            <p style={{ color: 'var(--muted)', fontSize: '0.8rem', marginTop: 8 }}>
              بإرسالك التقييم فأنت توافق على مراجعته ونشره على صفحة المنتج. طالما لم تجد إجابتك جرّب{' '}
              <Link href="/faq" style={{ color: 'var(--primary)', fontWeight: 700 }}>الأسئلة الشائعة</Link>.
            </p>
          </form>
        )}
      </div>
    </section>
  );
}
