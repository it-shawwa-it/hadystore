'use client';

import { useEffect, useState } from 'react';
import { adminFetch } from '../../../../lib/adminApi';
import { useToast } from '../../../../lib/toast';
import { formatDate } from '../../../../lib/format';

export default function AdminTeamPage() {
  const toast = useToast();
  const [admins, setAdmins] = useState<any[]>([]);
  const [me, setMe] = useState('');
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ email: '', password: '' });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [list, session] = await Promise.all([
        adminFetch('/api/admin/admins'),
        adminFetch('/api/admin/me').catch(() => ({})),
      ]);
      setAdmins(list);
      if (session?.email) setMe(session.email);
    } catch (e: any) { toast(e.message, 'error'); }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminFetch('/api/admin/admins', { method: 'POST', body: JSON.stringify(form) });
      toast('تمت إضافة المدير الجديد — يمكنه الدخول من /admin/login');
      setForm({ email: '', password: '' });
      load();
    } catch (err: any) { toast(err.message, 'error'); }
    setSaving(false);
  };

  const [resetLink, setResetLink] = useState<{ email: string; path: string } | null>(null);
  const [resetBusyId, setResetBusyId] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const makeResetLink = async (a: any) => {
    setResetBusyId(a.id);
    try {
      const r = await adminFetch(`/api/admin/admins/${a.id}`, { method: 'POST' });
      setResetLink({ email: a.email, path: r.path });
      setCopied(false);
      toast('تم إنشاء رابط تعيين كلمة المرور — صالح ساعة واحدة');
    } catch (err: any) { toast(err.message, 'error'); }
    setResetBusyId(null);
  };

  const copyResetLink = async () => {
    if (!resetLink) return;
    const full = `${window.location.origin}${resetLink.path}`;
    try { await navigator.clipboard.writeText(full); setCopied(true); toast('تم نسخ الرابط'); }
    catch { toast('انسخ الرابط يدوياً من الصندوق بالأسفل', 'error'); }
  };

  const shareResetLink = () => {
    if (!resetLink) return;
    const full = `${window.location.origin}${resetLink.path}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(`رابط تعيين كلمة مرور لوحة تحكم الهادي ستور (صالح ساعة واحدة): ${full}`)}`, '_blank');
  };

  const remove = async (a: any) => {
    if (!confirm(`حذف حساب المدير ${a.email} نهائياً؟`)) return;
    try {
      await adminFetch(`/api/admin/admins/${a.id}`, { method: 'DELETE' });
      toast('تم حذف الحساب');
      load();
    } catch (err: any) { toast(err.message, 'error'); }
  };

  return (
    <div>
      <h1>👥 فريق العمل (المديرون)</h1>
      <p style={{ color: 'var(--muted)', marginBottom: 18, lineHeight: 1.8 }}>
        أضف مديرين جدداً، احذف الحسابات غير اللازمة، أو أنشئ رابط تعيين كلمة مرور
        (صالحة ساعة واحدة ولاستخدام مرة واحدة) لأي مدير نسي كلمة المرور — انسخه وأرسله له بأي وسيلة.
      </p>
      {resetLink && (
        <div className="form-card" style={{ marginBottom: 18, borderColor: 'var(--primary)', background: 'var(--primary-light)' }}>
          <strong>🔗 رابط تعيين كلمة المرور لـ <span dir="ltr">{resetLink.email}</span> — صالح ساعة واحدة</strong>
          <div dir="ltr" style={{ marginTop: 10, background: '#fff', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 12px', fontSize: '0.82rem', wordBreak: 'break-all', userSelect: 'all' }}>
            {`${typeof window !== 'undefined' ? window.location.origin : ''}${resetLink.path}`}
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
            <button className="btn btn-primary btn-sm" onClick={copyResetLink}>{copied ? '✅ تم النسخ' : '📋 نسخ الرابط'}</button>
            <button className="btn btn-whatsapp btn-sm" onClick={shareResetLink}>💬 إرسال عبر واتساب</button>
            <button className="btn btn-ghost btn-sm" onClick={() => setResetLink(null)}>إغلاق ✕</button>
          </div>
        </div>
      )}
      <div className="checkout-grid" style={{ gridTemplateColumns: '1fr 1.4fr' }}>
        <form className="form-card" onSubmit={add}>
          <h3 style={{ marginBottom: 16 }}>إضافة مدير جديد</h3>
          <div className="form-group"><label>البريد الإلكتروني *</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} dir="ltr" required /></div>
          <div className="form-group"><label>كلمة المرور * (8 أحرف على الأقل)</label><input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></div>
          <button className="btn btn-primary btn-block" disabled={saving}>{saving ? 'جاري الإضافة...' : 'إضافة المدير'}</button>
          <p style={{ color: 'var(--muted)', fontSize: '0.85rem', marginTop: 10 }}>كل مدير لديه صلاحيات كاملة على اللوحة. غيّر كلمة مرورك الشخصية من /admin/settings.</p>
        </form>

        {loading ? <div className="skeleton" style={{ height: 240 }} /> : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead><tr><th>البريد الإلكتروني</th><th>تاريخ الإنشاء</th><th>إجراءات</th></tr></thead>
              <tbody>
                {admins.map((a) => (
                  <tr key={a.id}>
                    <td><span dir="ltr">{a.email}</span>{a.email === me && <span className="status-pill status-confirmed" style={{ marginInlineStart: 8 }}>أنت</span>}</td>
                    <td>{formatDate(a.createdAt)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => makeResetLink(a)} disabled={resetBusyId === a.id}>
                          {resetBusyId === a.id ? 'جاري الإنشاء...' : '🔗 رابط كلمة مرور'}
                        </button>
                        {a.email === me
                          ? <span style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>حسابك الحالي</span>
                          : <button className="btn btn-danger btn-sm" onClick={() => remove(a)}>حذف</button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
