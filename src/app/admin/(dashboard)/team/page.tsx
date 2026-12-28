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
                      {a.email === me
                        ? <span style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>حسابك الحالي</span>
                        : <button className="btn btn-danger btn-sm" onClick={() => remove(a)}>حذف</button>}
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
