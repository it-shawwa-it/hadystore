'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/lib/cart';
import { useToast } from '@/lib/toast';

export default function ProductBuyBox({ product }: { product: any }) {
  const { add, setOpen } = useCart();
  const toast = useToast();
  const router = useRouter();
  const images = product.images?.length ? product.images : [{ url: '/placeholder.svg' }];
  const [active, setActive] = useState(0);
  const [size, setSize] = useState(product.sizes?.[0] || '');
  const [color, setColor] = useState(product.colors?.[0] || '');
  const [qty, setQty] = useState(1);
  const [lightbox, setLightbox] = useState(false);
  const out = product.stock <= 0;

  const buildItem = () => ({
    productId: product.id,
    name: product.name,
    slug: product.slug,
    price: product.price,
    image: images[0].url,
    quantity: qty,
    stock: product.stock,
    size: size || undefined,
    color: color || undefined,
  });

  const addToCart = () => {
    if (out) return;
    add(buildItem());
    toast('تمت إضافة المنتج إلى السلة');
  };

  const buyNow = () => {
    if (out) return;
    add(buildItem());
    setOpen(false);
    router.push('/checkout');
  };

  return (
    <div>
      <div className="gallery-main" onClick={() => setLightbox(true)} style={{ cursor: 'zoom-in' }} title="اضغط لتكبير الصورة">
        <img src={images[active].url} alt={product.name} />
      </div>
      {images.length > 1 && (
        <div className="gallery-thumbs">
          {images.map((img: any, i: number) => (
            <button key={i} className={i === active ? 'active' : ''} onClick={() => setActive(i)}>
              <img src={img.url} alt="" />
            </button>
          ))}
        </div>
      )}
      {product.sizes?.length > 0 && (
        <div className="opt-group">
          <label>المقاس:</label>
          <div className="opt-list">
            {product.sizes.map((s: string) => (
              <button key={s} className={`opt-btn ${size === s ? 'active' : ''}`} onClick={() => setSize(s)}>{s}</button>
            ))}
          </div>
        </div>
      )}
      {product.colors?.length > 0 && (
        <div className="opt-group">
          <label>اللون:</label>
          <div className="opt-list">
            {product.colors.map((c: string) => (
              <button key={c} className={`opt-btn ${color === c ? 'active' : ''}`} onClick={() => setColor(c)}>{c}</button>
            ))}
          </div>
        </div>
      )}
      <div className="opt-group">
        <label>الكمية:</label>
        <span className="qty-box">
          <button onClick={() => setQty(Math.min(product.stock || 99, qty + 1))}>+</button>
          <span>{qty}</span>
          <button onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
        </span>
      </div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button className="btn btn-green" style={{ flex: 1 }} onClick={addToCart} disabled={out}>
          {out ? 'غير متاح حالياً' : '🛒 أضف إلى السلة'}
        </button>
        <button className="btn btn-primary" style={{ flex: 1 }} onClick={buyNow} disabled={out}>
          ⚡ اشترِ الآن
        </button>
      </div>
      {lightbox && (
        <div className="lightbox" onClick={() => setLightbox(false)} role="dialog" aria-label="تكبير الصورة">
          <button type="button" className="lightbox-close" aria-label="إغلاق" onClick={() => setLightbox(false)}>✕</button>
          {images.length > 1 && (
            <button type="button" className="lightbox-nav prev" aria-label="الصورة السابقة" onClick={(e) => { e.stopPropagation(); setActive((active - 1 + images.length) % images.length); }}>‹</button>
          )}
          <img src={images[active].url} alt={product.name} onClick={(e) => e.stopPropagation()} />
          {images.length > 1 && (
            <button type="button" className="lightbox-nav next" aria-label="الصورة التالية" onClick={(e) => { e.stopPropagation(); setActive((active + 1) % images.length); }}>›</button>
          )}
        </div>
      )}
    </div>
  );
}
