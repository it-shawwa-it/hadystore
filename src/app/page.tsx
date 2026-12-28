import Link from 'next/link';
import { getCategories, getProducts, getTestimonials, getSettings } from '@/lib/store';
import ProductCard from '@/components/ProductCard';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [categories, featured, latest, testimonials, settings] = await Promise.all([
    getCategories(),
    getProducts({ featuredOnly: true, limit: 8 }),
    getProducts({ limit: 8 }),
    getTestimonials(),
    getSettings(),
  ]);
  const catName = new Map(categories.map((c: any) => [c.id, c.name]));
  const withCat = (list: any[]) => list.map((p) => ({ ...p, categoryName: catName.get(p.categoryId) }));

  return (
    <>
      <section className="hero">
        <div className="container">
          <div className="detail-grid" style={{ alignItems: 'center' }}>
            <div>
              <h1>{settings.hero_title || 'كل ما يحتاجه بيتك في مكان واحد'}</h1>
              <p>{settings.hero_subtitle || 'مفروشات وملابس وأدوات منزلية بجودة عالية وأسعار منافسة — توصيل لجميع المحافظات'}</p>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <Link href="/products" className="btn btn-primary">تسوق الآن ←</Link>
                <Link href="/track" className="btn btn-outline">تتبع طلبك</Link>
              </div>
            </div>
            {settings.hero_image && <img className="hero-img" src={settings.hero_image} alt="عروض المتجر" />}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="features">
            <div className="feature"><div className="icon">🚚</div><h3>توصيل سريع</h3><p>نوصل لجميع محافظات مصر خلال 2–5 أيام عمل</p></div>
            <div className="feature"><div className="icon">💵</div><h3>الدفع عند الاستلام</h3><p>ادفع كاش عند الاستلام أو حوّل فودافون كاش</p></div>
            <div className="feature"><div className="icon">↩️</div><h3>استبدال واسترجاع</h3><p>إمكانية الاستبدال والاسترجاع خلال 14 يوماً</p></div>
            <div className="feature"><div className="icon">✅</div><h3>جودة مضمونة</h3><p>منتجات مختارة بعناية مع ضمان الجودة</p></div>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <h2 className="section-title">تسوق حسب القسم</h2>
          <p className="section-sub">اختر القسم المناسب لك</p>
          <div className="cat-grid">
            {categories.map((c: any) => (
              <Link key={c.id} href={`/products?category=${c.slug}`} className="cat-card">
                <img src={c.image || '/placeholder.svg'} alt={c.name} loading="lazy" />
                <div className="cat-card-body">
                  <h3>{c.name}</h3>
                  {c.description && <p>{c.description}</p>}
                  <span className="cat-count">{c.productCount} منتج</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <h2 className="section-title">⭐ الأكثر مبيعاً</h2>
            <p className="section-sub">منتجات مختارة بعناية لعملائنا</p>
            <div className="product-grid">
              {withCat(featured).map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <h2 className="section-title">🆕 أحدث المنتجات</h2>
          <p className="section-sub">وصل حديثاً إلى المتجر</p>
          <div className="product-grid">
            {withCat(latest).map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
          <div className="text-center mt-2">
            <Link href="/products" className="btn btn-green">عرض كل المنتجات ←</Link>
          </div>
        </div>
      </section>

      {testimonials.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <h2 className="section-title">💬 آراء عملائنا</h2>
            <p className="section-sub">ماذا يقول عملاؤنا عنا</p>
            <div className="cat-grid">
              {testimonials.map((t: any) => (
                <div key={t.id} className="feature" style={{ textAlign: 'start' }}>
                  <div style={{ color: 'var(--accent)', fontSize: '1.2rem' }}>{'⭐'.repeat(t.rating)}</div>
                  <p style={{ margin: '10px 0' }}>“{t.text}”</p>
                  <strong>— {t.name}</strong>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
