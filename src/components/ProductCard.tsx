'use client';

import Link from 'next/link';
import { useCart } from '@/lib/cart';
import { useFavorites } from '@/lib/favorites';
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
  const { has, toggle } = useFavorites();
  const toast = useToast();
  const isFav = has(product.id);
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
      stock: product.stock,
    });
    toast('تمت إضافة المنتج إلى السلة');
  };

  const toggleFav = (e: React.MouseEvent) => {
    e.preventDefault();
    toggle({ id: product.id, name: product.name, slug: product.slug, price: product.price, oldPrice: product.oldPrice, stock: product.stock, image: img });
    toast(isFav ? 'أُزيل من المفضلة' : 'أُضيف إلى المفضلة ❤️');
  };

  return (
    <div className="product-card" style={{ position: 'relative' }}>
      <Link href={`/products/${product.slug}`} className="product-img-wrap">
        <img src={img} alt={product.name} loading="lazy" />
        {pct > 0 && <span className="badge-discount">خصم {pct}%</span>}
        {out && <span className="badge-out">نفد المخزون</span>}
      </Link>
      <button type="button" className={`fav-btn ${isFav ? 'active' : ''}`} onClick={toggleFav} aria-label={isFav ? 'إزالة من المفضلة' : 'إضافة للمفضلة'} aria-pressed={isFav} title={isFav ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}>
        {isFav ? '❤️' : '🤍'}
      </button>
      <div className="product-body">
        {product.categoryName && <span className="product-cat">{product.categoryName}</span>}
        <Link href={`/products/${product.slug}`} className="product-name">{product.name}</Link>
        <div className="product-price">
          <span className="price-now">{money(product.price)}</span>
          {product.oldPrice && product.oldPrice > product.price && (
            <span className="price-old">{money(product.oldPrice)}</span>
          )}
        </div>
        {!out && product.stock < 10 && <span className="stock-low">⚠️ متبقي {product.stock} قطعة فقط</span>}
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
