'use client';

import Link from 'next/link';
import { useFavorites } from '@/lib/favorites';
import { useToast } from '@/lib/toast';
import ProductCard from '@/components/ProductCard';

export default function FavoritesPage() {
  const { items, clear } = useFavorites();
  const toast = useToast();

  return (
    <div className="container">
      <div className="page-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="section-title">❤️ المفضلة</h1>
          <p className="section-sub">{items.length} منتج محفوظ في مفضلتك</p>
        </div>
        {items.length > 0 && (
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => { clear(); toast('تم إفراغ المفضلة'); }}
          >
            إفراغ المفضلة
          </button>
        )}
      </div>
      {items.length === 0 ? (
        <div className="empty-cart form-card">
          <div className="big">🤍</div>
          <p>لا توجد منتجات في المفضلة بعد — اضغط القلب على أي منتج لحفظه هنا</p>
          <Link href="/products" className="btn btn-green mt-2">تصفح المنتجات</Link>
        </div>
      ) : (
        <div className="product-grid">
          {items.map((f) => (
            <ProductCard
              key={f.id}
              product={{
                id: f.id,
                name: f.name,
                slug: f.slug,
                price: f.price,
                oldPrice: f.oldPrice ?? null,
                stock: f.stock ?? 99,
                images: [{ url: f.image }],
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
