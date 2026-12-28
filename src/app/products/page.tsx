'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import ProductCard from '@/components/ProductCard';

type Category = { id: number; name: string; slug: string };

function ProductsInner() {
  const sp = useSearchParams();
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState(sp.get('category') || '');
  const [search, setSearch] = useState(sp.get('search') || '');
  const [sort, setSort] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  useEffect(() => {
    fetch('/api/categories').then((r) => r.json()).then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (search) params.set('search', search);
    if (sort) params.set('sort', sort);
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);
    fetch(`/api/products?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => { setProducts(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [category, search, sort, minPrice, maxPrice]);

  const catName = new Map(categories.map((c) => [c.id, c.name]));

  return (
    <div className="container">
      <div className="page-head">
        <h1 className="section-title">المنتجات</h1>
        <p className="section-sub">{products.length} منتج متاح</p>
      </div>

      <div className="filters">
        <div>
          <label>القسم</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">كل الأقسام</option>
            {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label>بحث</label>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="اسم المنتج..." />
        </div>
        <div>
          <label>الترتيب</label>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="">الأحدث</option>
            <option value="price-asc">السعر: من الأقل</option>
            <option value="price-desc">السعر: من الأعلى</option>
          </select>
        </div>
        <div>
          <label>أقل سعر (ج.م)</label>
          <input type="number" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} placeholder="0" />
        </div>
        <div>
          <label>أعلى سعر (ج.م)</label>
          <input type="number" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="10000" />
        </div>
      </div>

      {loading ? (
        <div className="product-grid">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 320 }} />)}
        </div>
      ) : products.length === 0 ? (
        <div className="empty-cart">
          <div className="big">🔍</div>
          <p>لا توجد منتجات مطابقة لبحثك</p>
        </div>
      ) : (
        <div className="product-grid">
          {products.map((p) => <ProductCard key={p.id} product={{ ...p, categoryName: catName.get(p.categoryId) }} />)}
        </div>
      )}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="container"><div className="skeleton" style={{ height: 400, marginTop: 24 }} /></div>}>
      <ProductsInner />
    </Suspense>
  );
}
