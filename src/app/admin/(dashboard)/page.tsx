'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { adminFetch } from '../../../lib/adminApi';
import { money } from '../../../lib/format';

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

  return (
    <div>
      <h1>📊 لوحة التحكم</h1>
      <div className="stats-grid">
        <div className="stat-card"><div className="num">{money(stats.totalSales)}</div><div className="lbl">إجمالي المبيعات (المسلمة)</div></div>
        <div className="stat-card"><div className="num">{stats.todayOrders}</div><div className="lbl">طلبات اليوم</div></div>
        <div className="stat-card"><div className="num">{stats.monthOrders}</div><div className="lbl">طلبات هذا الشهر</div></div>
        <div className="stat-card"><div className="num">{stats.newOrders}</div><div className="lbl">طلبات جديدة بانتظار التأكيد</div></div>
      </div>

      <div className="grid-2">
        <div className="form-card">
          <h3 style={{ marginBottom: 12 }}>⚠️ منتجات أوشك مخزونها على النفاد</h3>
          {stats.lowStock?.length ? (
            stats.lowStock.map((p: any) => (
              <div key={p.id} className="summary-row">
                <span>{p.name}</span>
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
