'use client';

import Link from 'next/link';
import { useCart, cartKey } from '@/lib/cart';
import { money } from '@/lib/format';

export default function CartPage() {
  const { items, setQty, remove, clear, subtotal, count } = useCart();

  return (
    <div className="container">
      <div className="page-head">
        <h1 className="section-title">🛒 سلة التسوق</h1>
        <p className="section-sub">{count} منتج في السلة</p>
      </div>
      {items.length === 0 ? (
        <div className="empty-cart form-card">
          <div className="big">🛒</div>
          <p>سلتك فارغة حالياً</p>
          <Link href="/products" className="btn btn-green mt-2">تصفح المنتجات</Link>
        </div>
      ) : (
        <div className="checkout-grid">
          <div className="form-card">
            {items.map((item) => {
              const key = cartKey(item);
              return (
                <div key={key} className="cart-item">
                  <img src={item.image} alt={item.name} />
                  <div className="cart-item-info">
                    <div className="cart-item-name">{item.name}</div>
                    {(item.size || item.color) && (
                      <div className="cart-item-opt">{[item.size, item.color].filter(Boolean).join(' / ')}</div>
                    )}
                    <div className="cart-item-price">{money(item.price)} × {item.quantity} = {money(item.price * item.quantity)}</div>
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
            })}
            <button className="remove-link mt-2" onClick={clear}>إفراغ السلة بالكامل</button>
          </div>
          <div className="form-card">
            <h3 style={{ marginBottom: 12 }}>ملخص الطلب</h3>
            <div className="summary-row"><span>المجموع الفرعي</span><strong>{money(subtotal)}</strong></div>
            <div className="summary-row"><span>الشحن</span><span>يُحسب في صفحة الدفع حسب المحافظة</span></div>
            <Link href="/checkout" className="btn btn-primary btn-block mt-2">إتمام الطلب ←</Link>
            <Link href="/products" className="btn btn-ghost btn-block mt-2">متابعة التسوق</Link>
          </div>
        </div>
      )}
    </div>
  );
}
