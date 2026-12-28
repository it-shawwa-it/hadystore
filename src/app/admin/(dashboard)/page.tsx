'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { adminFetch, withToken } from '../../../lib/adminApi';
import { money } from '../../../lib/format';
import { ORDER_STATUSES } from '../../../lib/data';

export default function AdminHomePage() {
  const [stats, setStats] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    adminFetch('/api/admin/stats').then(setStats).catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="alert alert-error">{error}</div>;
  if (!stats)
    return (
      <div>
        <h1>لوحة التحكم</h1>
        <div className="skeleton" style={{ height: 140 }} />
      </div>
    );

  const chart: any[] = stats.salesChart || [];
  const maxTotal = Math.max(...chart.map((c) => c.total), 1);
  const statusCount = (s: string) => Number(stats.ordersByStatus?.find((x: any) => x.status === s)?.count || 0);

  return (
    <div>
      <h1>📊 لوحة التحكم</h1>
      {Number(stats.newOrders || 0) > 0 && (
        <div className="alert alert-success" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <span>🔔 لديك <strong>{stats.newOrders}</strong> طلب جديد بانتظار التأكيد — راجِعها الآن وابدأ تجهيزها.</span>
          <Link href="/admin/orders?status=pending" className="btn btn-primary btn-sm">عرض الطلبات الجديدة ←</Link>
        </div>
      )}
      {Number(stats.unreadMessages || 0) > 0 && (
        <div className="alert alert-success" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <span>✉️ لديك <strong>{stats.unreadMessages}</strong> رسالة جديدة من العملاء بانتظار القراءة والرد.</span>
          <Link href="/admin/messages" className="btn btn-primary btn-sm">فتح صندوق الرسائل ←</Link>
        </div>
      )}
      {stats.lowStock?.some((p: any) => p.stock === 0) && (
        <div className="alert alert-error" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <span>⛔ توجد منتجات نفد مخزونها تماماً ولن تظهر للبيع — حدّث الكميات من صفحة المنتجات.</span>
          <Link href="/admin/products" className="btn btn-danger btn-sm">تحديث المخزون</Link>
        </div>
      )}
      <div className="stats-grid">
        <div className="stat-card"><div className="num">{money(stats.totalSales)}</div><div className="lbl">إجمالي المبيعات (المسلمة)</div></div>
        <div className="stat-card"><div className="num">{stats.todayOrders}</div><div className="lbl">طلبات اليوم</div></div>
        <div className="stat-card"><div className="num">{stats.monthOrders}</div><div className="lbl">طلبات هذا الشهر</div></div>
        <div className="stat-card"><div className="num">{stats.newOrders}</div><div className="lbl">طلبات جديدة بانتظار التأكيد</div></div>
        <div className="stat-card"><div className="num">{stats.productsCount ?? '-'}</div><div className="lbl">إجمالي المنتجات</div></div>
        <div className="stat-card"><div className="num">{stats.subscribersCount ?? '-'}</div><div className="lbl">مشترك في النشرة البريدية</div></div>
      </div>

      <div className="form-card mb-2">
        <h3 style={{ marginBottom: 4 }}>📈 قيمة الطلبات — آخر 14 يوماً</h3>
        <p style={{ color: 'var(--muted)', fontSize: '0.88rem', marginBottom: 10 }}>إجمالي الطلبات غير الملغاة يومياً (ج.م)</p>
        {chart.length > 0 ? (
          <svg viewBox="0 0 560 200" style={{ width: '100%', height: 'auto' }} role="img" aria-label="رسم بياني للمبيعات">
            <line x1="0" y1="168" x2="560" y2="168" stroke="#e2e8f0" strokeWidth="2" />
            {chart.map((c: any, i: number) => {
              const barW = 560 / chart.length;
              const h = Math.max(2, (c.total / maxTotal) * 148);
              const x = i * barW;
              const dayNum = Number(String(c.date).slice(8, 10)) || i + 1;
              return (
                <g key={c.date}>
                  <title>{`${c.date} — ${money(c.total)} (${c.count} طلب)`}</title>
                  <rect x={x + 4} y={168 - h} width={barW - 8} height={h} rx="5" fill="#0f766e" />
                  <text x={x + barW / 2} y={188} textAnchor="middle" fontSize="10" fill="#64748b">{dayNum}</text>
                </g>
              );
            })}
          </svg>
        ) : (
          <p style={{ color: 'var(--muted)' }}>لا توجد بيانات بعد</p>
        )}
      </div>

      <div className="form-card mb-2">
        <h3 style={{ marginBottom: 12 }}>🧾 الطلبات حسب الحالة</h3>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {ORDER_STATUSES.map((s) => (
            <Link key={s.value} href={`/admin/orders?status=${s.value}`} className={`status-pill status-${s.value}`}>
              {s.label}: {statusCount(s.value)}
            </Link>
          ))}
        </div>
      </div>

      {stats.recentOrders?.length > 0 && (
        <div className="form-card mb-2">
          <h3 style={{ marginBottom: 12 }}>🕐 أحدث الطلبات</h3>
          <div className="table-wrap" style={{ border: 'none' }}>
            <table className="admin-table" style={{ minWidth: 520 }}>
              <thead><tr><th>رقم الطلب</th><th>العميل</th><th>القطع</th><th>الإجمالي</th><th>الحالة</th><th></th></tr></thead>
              <tbody>
                {stats.recentOrders.map((o: any) => (
                  <tr key={o.id}>
                    <td><span dir="ltr" style={{ fontWeight: 700 }}>{o.orderNumber}</span></td>
                    <td>{o.customerName}<div style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>{o.governorate}</div></td>
                    <td>{o.itemsCount}</td>
                    <td><strong>{money(o.total)}</strong></td>
                    <td><span className={`status-pill status-${o.status}`}>{ORDER_STATUSES.find((s) => s.value === o.status)?.label || o.status}</span></td>
                    <td><Link href={withToken(`/admin/orders/${o.id}/invoice`)} target="_blank" className="btn btn-ghost btn-sm">فاتورة</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="grid-2">
        <div className="form-card">
          <h3 style={{ marginBottom: 12 }}>⚠️ منتجات أوشك مخزونها على النفاد</h3>
          {stats.lowStock?.length ? (
            stats.lowStock.map((p: any) => (
              <div key={p.id} className="summary-row">
                <Link href="/admin/products" style={{ fontWeight: 600 }}>{p.name}</Link>
                <strong style={{ color: p.stock === 0 ? 'var(--danger)' : 'var(--accent-dark)' }}>{p.stock} قطعة</strong>
              </div>
            ))
          ) : (
            <p style={{ color: 'var(--muted)' }}>لا توجد منتجات منخفضة المخزون</p>
          )}
          <Link href="/admin/products" className="btn btn-ghost btn-sm mt-2">إدارة المنتجات</Link>
        </div>
        <div className="form-card">
          <h3 style={{ marginBottom: 12 }}>🏆 الأكثر مبيعاً</h3>
          {stats.topProducts?.length ? (
            stats.topProducts.map((p: any, i: number) => (
              <div key={i} className="summary-row">
                <span>{p.name}</span>
                <strong>{Number(p.qty)} قطعة</strong>
              </div>
            ))
          ) : (
            <p style={{ color: 'var(--muted)' }}>لا توجد مبيعات بعد</p>
          )}
          <Link href="/admin/orders" className="btn btn-ghost btn-sm mt-2">عرض الطلبات</Link>
        </div>
      </div>
    </div>
  );
}
