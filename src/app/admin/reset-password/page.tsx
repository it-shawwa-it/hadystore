'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import Logo from '@/components/Logo';

function ResetInner() {
  const sp = useSearchParams();
  const token = sp.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) return setError('تأكيد كلمة المرور غير مطابق');
    if (password.length < 8) return setError('كلمة المرور يجب أن تكون 8 أحرف على الأقل');
    setLoading(true);
    try {
      const res = await fetch('/api/admin/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword: password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setError(data.error || 'الرابط غير صالح أو منتهٍ — اطلب رابطاً جديداً من مدير اللوحة');
        setLoading(false);
        return;
      }
      setDone(true);
    } catch {
      setError('تعذّر الاتصال بالخادم — حاول مرة أخرى');
      setLoading(false);
    }
  };

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}><Logo size={64} /></div>
        <p>تعيين كلمة مرور جديدة</p>
        {done ? (
          <>
            <div className="alert alert-success">✅ تم تغيير كلمة المرور بنجاح — يمكنك الآن تسجيل الدخول بها.</div>
            <Link href="/admin/login" className="btn btn-primary btn-block">الذهاب لصفحة الدخول ←</Link>
          </>
        ) : !token ? (
          <div className="alert alert-error">الرابط غير مكتمل — افتح رابط تعيين كلمة المرور الذي أرسله لك مدير اللوحة كما هو.</div>
        ) : (
          <>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={submit}>
              <div className="form-group">
                <label>كلمة المرور الجديدة (8 أحرف على الأقل)</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="new-password"
                    style={{ flex: 1 }}
                  />
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowPw(!showPw)} aria-label="إظهار/إخفاء كلمة المرور">
                    {showPw ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>
              <div className="form-group">
                <label>تأكيد كلمة المرور الجديدة</label>
                <input type={showPw ? 'text' : 'password'} value={confirm} onChange={(e) => setConfirm(e.target.value)} required autoComplete="new-password" />
              </div>
              <button className="btn btn-primary btn-block" disabled={loading}>
                {loading ? <><span className="spinner" /> جاري الحفظ...</> : 'حفظ كلمة المرور الجديدة'}
              </button>
            </form>
            <p style={{ color: 'var(--muted)', fontSize: '0.82rem', textAlign: 'center', marginTop: 14 }}>
              هذا الرابط صالح لمدة ساعة واحدة ولاستخدام مرة واحدة فقط.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="login-wrap"><div className="login-card">جاري التحميل...</div></div>}>
      <ResetInner />
    </Suspense>
  );
}
