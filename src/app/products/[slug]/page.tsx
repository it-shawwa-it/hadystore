import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getProductBySlug, getRelated, getSettings, getProductReviews } from '@/lib/store';
import { money, discountPercent } from '@/lib/format';
import { productInquiryMessage, whatsappLink } from '@/lib/whatsapp';
import ProductCard from '@/components/ProductCard';
import ProductBuyBox from './ProductBuyBox';
import FavoriteButton from '@/components/FavoriteButton';
import ProductReviews from '@/components/ProductReviews';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProductBySlug(slug).catch(() => null);
  if (!p) return { title: 'المنتج غير موجود' };
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '');
  const img = p.images?.[0]?.url || '/placeholder.svg';
  const absolute = img.startsWith('http') ? img : siteUrl ? `${siteUrl}${img}` : img;
  return {
    title: p.name,
    description: (p.description || p.name).slice(0, 160),
    openGraph: {
      title: p.name,
      description: (p.description || '').slice(0, 160),
      type: 'website',
      images: [absolute],
    },
    twitter: { card: 'summary_large_image', title: p.name, description: (p.description || '').slice(0, 160), images: [absolute] },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const [related, settings, ratingData] = await Promise.all([
    getRelated(product),
    getSettings(),
    getProductReviews(product.id).catch(() => ({ reviews: [] as any[], count: 0, avg: 0 })),
  ]);
  const pct = discountPercent(product.price, product.oldPrice);
  const siteU = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '');
  const firstImg = product.images?.[0]?.url || '/placeholder.svg';
  const absImg = firstImg.startsWith('http') ? firstImg : siteU ? `${siteU}${firstImg}` : firstImg;
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: (product.description || product.name).slice(0, 300),
    image: [absImg],
    sku: product.sku || undefined,
    category: product.category?.name || undefined,
    offers: {
      '@type': 'Offer',
      ...(siteU ? { url: `${siteU}/products/${product.slug}` } : {}),
      priceCurrency: 'EGP',
      price: product.price,
      availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
    ...(ratingData.count > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: ratingData.avg,
            reviewCount: ratingData.count,
          },
        }
      : {}),
  };
  const wa = settings.whatsapp_number
    ? whatsappLink(settings.whatsapp_number, productInquiryMessage(product, settings.product_inquiry_template))
    : null;

  return (
    <div className="container">
      <div className="page-head">
        <div className="breadcrumb">
          <Link href="/">الرئيسية</Link> / <Link href="/products">المنتجات</Link>
          {product.category && <> / <Link href={`/products?category=${product.category.slug}`}>{product.category.name}</Link></>}
          {' '} / {product.name}
        </div>
      </div>

      <div className="detail-grid">
        <div>
          <ProductBuyBox product={product} />
        </div>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>{product.name}</h1>
          {product.category && <p style={{ color: 'var(--muted)' }}>القسم: {product.category.name}</p>}
          <div className="product-price" style={{ margin: '14px 0' }}>
            <span className="price-now" style={{ fontSize: '1.8rem' }}>{money(product.price)}</span>
            {product.oldPrice && product.oldPrice > product.price && (
              <>
                <span className="price-old" style={{ fontSize: '1.1rem' }}>{money(product.oldPrice)}</span>
                <span className="badge-discount" style={{ position: 'static' }}>وفّر {pct}%</span>
              </>
            )}
          </div>
          {product.stock <= 0 ? (
            <p className="stock-out">❌ نفد المخزون حالياً</p>
          ) : product.stock < 10 ? (
            <p className="stock-low">⚠️ متبقي {product.stock} قطعة فقط — اطلب الآن</p>
          ) : (
            <p className="stock-note">✅ متوفر ({product.stock} قطعة)</p>
          )}
          {product.description && <p style={{ marginTop: 16, color: '#334155' }}>{product.description}</p>}
          {product.sku && <p className="sku-note">كود المنتج: {product.sku}</p>}

          <div className="detail-actions">
            {wa && (
              <a href={wa} target="_blank" rel="noreferrer" className="btn btn-whatsapp">
                💬 اطلب عبر واتساب
              </a>
            )}
            <FavoriteButton product={{ id: product.id, name: product.name, slug: product.slug, price: product.price, oldPrice: product.oldPrice, stock: product.stock, image: product.images?.[0]?.url || '/placeholder.svg' }} />
          </div>
          <p style={{ color: 'var(--muted)', fontSize: '0.88rem', marginTop: 12 }}>
            💵 الدفع عند الاستلام أو فودافون كاش — 🚚 توصيل لجميع المحافظات — ↩️ استبدال واسترجاع خلال 14 يوماً
          </p>
        </div>
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd).replace(/</g, '\\u003c') }} />
      <ProductReviews productId={product.id} reviews={ratingData.reviews as any} avg={ratingData.avg} count={ratingData.count} />

      {related.length > 0 && (
        <section className="section">
          <h2 className="section-title">منتجات مشابهة</h2>
          <div className="product-grid">
            {related.map((p: any) => <ProductCard key={p.id} product={{ ...p, categoryName: product.category?.name }} />)}
          </div>
        </section>
      )}
    </div>
  );
}
