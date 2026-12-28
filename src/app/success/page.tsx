'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

function SuccessInner() {
  const sp = useSearchParams();
  const order = sp.get('order') || '';
  return (
    <div className="container">
      <div className="form-card text-center" style={{ marginTop: 40, padding: 40 }}>
        <div style={{ fontSize: '3.5rem' }}>🎉</div>
        <h1 style={{ margin: '12px 0' }}>تم استلام طلبك بنجاح!</h1>
        {order && (
          <>
            <p style={{ color: 'var(--muted)' }}>رقم طلبك هو:</p>
            <p style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)', margin: '8px 0 16px' }} dir="ltr">{order}</p>
            <p>احتفظ برقم الطلب ورقم هاتفك لتتبع حالة الطلب.</p>
          </>
        )}
        <p style={{ color: 'var(--muted)', marginTop: 8 }}>
          أكمل إرسال رسالة الواتساب التي فُتحت لك لتأكيد الطلب مع المتجر.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginTop: 24 }}>
          <Link href="/track" className="btn btn-green">📦 تتبع طلبك</Link>
          <Link href="/products" className="btn btn-ghost">متابعة التسوق</Link>
        </div>
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<div className="container"><div className="skeleton" style={{ height: 300, marginTop: 40 }} /></div>}>
      <SuccessInner />
    </Suspense>
  );
}
