'use client';

import { Suspense, useEffect, useState } from 'react';
import Logo from '@/components/Logo';
import { setAdminToken } from '@/lib/adminApi';
import { useSearchParams } from 'next/navigation';

function LoginInner() {
  const sp = useSearchParams();
  const next = sp.get('next') || '/admin';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState<Record<string, string>>({});
  useEffect(() => { fetch('/api/settings').then((r) => r.json()).then(setSettings).catch(() => {}); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'بيانات الدخول غير صحيحة');
        setLoading(false);
        return;
      }
      if (data.token) setAdminToken(data.token);
      // تحقق فعلي من حفظ الجلسة قبل التنقل: إن لم يحفظ المتصفح الكوكي (وضع خاص/حظر تتبع)
      // نعرض السبب بوضوح بدل حلقة «دخول ثم عودة لصفحة الدخول»
      try {
        const me = await fetch('/api/admin/me', {
          cache: 'no-store',
          headers: data.token ? { Authorization: `Bearer ${data.token}` } : {},
        });
        if (!me.ok) {
          setError('تم قبول بيانات الدخول، لكن المتصفح لم يحفظ جلسة الدخول (الكوكيز محظورة أو أنت في وضع التصفح الخاص). اسمح بالكوكيز لهذا الموقع أو جرّب متصفح Chrome ثم حاول مرة أخرى.');
          setLoading(false);
          return;
        }
      } catch {}
      // تنقّل كامل (Hard Navigation) حتى تُطبّق كوكي الجلسة فوراً
      // ولا تعلق الصفحة في حالة التحميل أبداً — مهما كان سياق العرض (إطار/متصفح عادي)
      window.location.href = next.startsWith('/admin') ? next : '/admin';
    } catch (err: any) {
      clearTimeout(timer);
      setError(err?.name === 'AbortError' ? 'انتهت مهلة الاتصال — تحقق من الإنترنت ثم حاول مرة أخرى' : 'تعذّر الاتصال بالخادم — حاول مرة أخرى بعد قليل');
      setLoading(false);
    }
  };

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}><Logo settings={settings} size={64} /></div>
        <p>تسجيل دخول لوحة التحكم</p>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={submit}>
          <div className="form-group">
            <label>البريد الإلكتروني</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required dir="ltr" style={{ textAlign: 'end' }} autoComplete="username" />
          </div>
          <div className="form-group">
            <label>كلمة المرور</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                style={{ flex: 1 }}
              />
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setShowPw(!showPw)}
                aria-label={showPw ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                title={showPw ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
              >
                {showPw ? '🙈' : '👁️'}
              </button>
            </div>
          </div>
          <button className="btn btn-primary btn-block" disabled={loading}>
            {loading ? <><span className="spinner" /> جاري الدخول...</> : 'تسجيل الدخول'}
          </button>
        </form>
        <p style={{ color: 'var(--muted)', fontSize: '0.82rem', textAlign: 'center', marginTop: 16, lineHeight: 1.8 }}>
          نسيت كلمة المرور؟ اطلب من مدير مسجّل إنشاء رابط تعيين كلمة مرور جديد
          <br />
          من صفحة «فريق العمل» داخل اللوحة ثم افتح الرابط الذي سيرسله لك.
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="login-wrap"><div className="login-card">جاري التحميل...</div></div>}>
      <LoginInner />
    </Suspense>
  );
}
