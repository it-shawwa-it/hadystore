'use client';

import { useEffect, useState } from 'react';
import { adminFetch } from '../../../../lib/adminApi';
import { useToast } from '../../../../lib/toast';
import { formatDate } from '../../../../lib/format';

function waLink(phone: string): string {
  let n = phone.replace(/[^\d]/g, '');
  if (n.startsWith('0')) n = '20' + n.slice(1);
  return `https://wa.me/${n}`;
}

export default function AdminMessagesPage() {
  const toast = useToast();
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [onlyUnread, setOnlyUnread] = useState(false);

  const load = async () => {
    setLoading(true);
    try { setList(await adminFetch('/api/admin/messages')); }
    catch (e: any) { toast(e.message, 'error'); }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const markRead = async (m: any, read: boolean) => {
    try {
      await adminFetch(`/api/admin/messages/${m.id}`, { method: 'PUT', body: JSON.stringify({ isRead: read }) });
      setList((prev) => prev.map((x) => (x.id === m.id ? { ...x, isRead: read } : x)));
    } catch (e: any) { toast(e.message, 'error'); }
  };

  const remove = async (m: any) => {
    if (!confirm(`حذف رسالة ${m.name} نهائياً؟`)) return;
    try {
      await adminFetch(`/api/admin/messages/${m.id}`, { method: 'DELETE' });
      toast('تم حذف الرسالة');
      setList((prev) => prev.filter((x) => x.id !== m.id));
    } catch (e: any) { toast(e.message, 'error'); }
  };

  const shown = onlyUnread ? list.filter((m) => !m.isRead) : list;
  const unread = list.filter((m) => !m.isRead).length;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 6 }}>
        <h1 style={{ margin: 0 }}>✉️ رسائل العملاء</h1>
        <label style={{ display: 'inline-flex', gap: 8, alignItems: 'center', fontWeight: 600 }}>
          <input type="checkbox" checked={onlyUnread} onChange={(e) => setOnlyUnread(e.target.checked)} />
          غير المقروء فقط {unread > 0 && <span className="status-pill status-new">{unread}</span>}
        </label>
      </div>
      <p style={{ color: 'var(--muted)', marginBottom: 18 }}>رسائل نموذج «تواصل معنا» في الموقع — تصل هنا فور إرسالها، والرد الأسرع عبر واتساب العميل.</p>

      {loading ? (
        <div className="skeleton" style={{ height: 260 }} />
      ) : shown.length === 0 ? (
        <div className="form-card text-center">
          <div style={{ fontSize: '2.4rem' }}>📭</div>
          <p style={{ marginTop: 8 }}>{onlyUnread ? 'لا توجد رسائل غير مقروءة' : 'لا توجد رسائل بعد — ستظهر هنا رسائل صفحة «تواصل معنا» فور إرسالها'}</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 12 }}>
          {shown.map((m) => (
            <article
              key={m.id}
              className="form-card"
              style={{ margin: 0, borderInlineStart: m.isRead ? undefined : '5px solid var(--primary)', opacity: m.isRead ? 0.85 : 1 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                <div>
                  <strong style={{ fontSize: '1.02rem' }}>{m.name}</strong>
                  {m.subject && <span style={{ color: 'var(--muted)', marginInlineStart: 8 }}>— {m.subject}</span>}
                  {!m.isRead && <span className="status-pill status-new" style={{ marginInlineStart: 8 }}>جديد</span>}
                  <div style={{ color: 'var(--muted)', fontSize: '0.83rem' }}>
                    <span dir="ltr">{m.phone}</span> • {formatDate(m.createdAt)}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <a className="btn btn-whatsapp btn-sm" href={waLink(m.phone)} target="_blank" rel="noreferrer">💬 رد واتساب</a>
                  <a className="btn btn-ghost btn-sm" href={`tel:${m.phone}`}>📞 اتصال</a>
                  {m.isRead ? (
                    <button className="btn btn-ghost btn-sm" onClick={() => markRead(m, false)}>تعليم كغير مقروء</button>
                  ) : (
                    <button className="btn btn-green btn-sm" onClick={() => markRead(m, true)}>✓ تمت القراءة</button>
                  )}
                  <button className="btn btn-danger btn-sm" onClick={() => remove(m)}>حذف</button>
                </div>
              </div>
              <p style={{ marginTop: 10, whiteSpace: 'pre-wrap', lineHeight: 1.9 }}>{m.message}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
