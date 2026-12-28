'use client';

import Link from 'next/link';
import { useCart, cartKey } from '@/lib/cart';
import { money } from '@/lib/format';

export default function CartDrawer() {
  const { items, open, setOpen, setQty, remove, subtotal } = useCart();

  if (!open) return null;

  return (
    <>
      <div className="drawer-overlay" onClick={() => setOpen(false)} />
      <aside className="drawer">
        <div className="drawer-head">
          <h3>🛒 سلة التسوق</h3>
          <button className="drawer-close" onClick={() => setOpen(false)} aria-label="إغلاق">✕</button>
        </div>
        <div className="drawer-body">
          {items.length === 0 ? (
            <div className="empty-cart">
              <div className="big">🛒</div>
              <p>سلتك فارغة حالياً</p>
              <Link href="/products" className="btn btn-green mt-2" onClick={() => setOpen(false)}>تصفح المنتجات</Link>
            </div>
          ) : (
            items.map((item) => {
              const key = cartKey(item);
              return (
                <div key={key} className="cart-item">
                  <img src={item.image} alt={item.name} />
                  <div className="cart-item-info">
                    <div className="cart-item-name">{item.name}</div>
                    {(item.size || item.color) && (
                      <div className="cart-item-opt">{[item.size, item.color].filter(Boolean).join(' / ')}</div>
                    )}
                    <div className="cart-item-price">{money(item.price * item.quantity)}</div>
                    <div className="cart-item-controls">
                      <span className="mini-qty">
                        <button onClick={() => setQty(key, item.quantity + 1)}>+</button>
                        <span>{item.quantity}</span>
                        <button onClick={() => setQty(key, item.quantity - 1)}>−</button>
                      </span>
                      <button className="remove-link" onClick={() => remove(key)}>حذف</button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
        {items.length > 0 && (
          <div className="drawer-foot">
            <div className="summary-row">
              <span>المجموع الفرعي</span>
              <strong>{money(subtotal)}</strong>
            </div>
            <p style={{ color: 'var(--muted)', fontSize: '0.85rem', marginBottom: 12 }}>الشحن يُحسب حسب المحافظة في صفحة الدفع</p>
            <Link href="/checkout" className="btn btn-primary btn-block" onClick={() => setOpen(false)}>إتمام الطلب ←</Link>
            <Link href="/cart" className="btn btn-ghost btn-block mt-2" onClick={() => setOpen(false)}>عرض السلة كاملة</Link>
          </div>
        )}
      </aside>
    </>
  );
}
