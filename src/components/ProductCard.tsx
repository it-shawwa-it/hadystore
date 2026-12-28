'use client';

import Link from 'next/link';
import { useCart } from '@/lib/cart';
import { useToast } from '@/lib/toast';
import { money, discountPercent } from '@/lib/format';

export type ProductLike = {
  id: number;
  name: string;
  slug: string;
  price: number;
  oldPrice: number | null;
  stock: number;
  images?: { url: string }[];
  categoryName?: string;
};

export default function ProductCard({ product }: { product: ProductLike }) {
  const { add } = useCart();
  const toast = useToast();
  const img = product.images?.[0]?.url || '/placeholder.svg';
  const pct = discountPercent(product.price, product.oldPrice);
  const out = product.stock <= 0;

  const addToCart = () => {
    if (out) return;
    add({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      image: img,
      quantity: 1,
    });
    toast('تمت إضافة المنتج إلى السلة');
  };

  return (
    <div className="product-card">
      <Link href={`/products/${product.slug}`} className="product-img-wrap">
        <img src={img} alt={product.name} loading="lazy" />
        {pct > 0 && <span className="badge-discount">خصم {pct}%</span>}
        {out && <span className="badge-out">نفد المخزون</span>}
      </Link>
      <div className="product-body">
        {product.categoryName && <span className="product-cat">{product.categoryName}</span>}
        <Link href={`/products/${product.slug}`} className="product-name">{product.name}</Link>
        <div className="product-price">
          <span className="price-now">{money(product.price)}</span>
          {product.oldPrice && product.oldPrice > product.price && (
            <span className="price-old">{money(product.oldPrice)}</span>
          )}
        </div>
        <div className="product-actions">
          <button className="btn btn-green" onClick={addToCart} disabled={out}>
            {out ? 'غير متاح' : '🛒 أضف للسلة'}
          </button>
          <Link href={`/products/${product.slug}`} className="btn btn-ghost">التفاصيل</Link>
        </div>
      </div>
    </div>
  );
}
