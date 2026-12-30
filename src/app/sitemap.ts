import type { MetadataRoute } from 'next';
import { getProducts } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
  const staticPaths = [
    { path: '', priority: 1 },
    { path: '/products', priority: 0.9 },
    { path: '/about', priority: 0.6 },
    { path: '/shipping-policy', priority: 0.5 },
    { path: '/returns', priority: 0.5 },
    { path: '/privacy', priority: 0.4 },
    { path: '/terms', priority: 0.4 },
    { path: '/contact', priority: 0.6 },
    { path: '/faq', priority: 0.5 },
    { path: '/track', priority: 0.5 },
  ];
  const entries: MetadataRoute.Sitemap = staticPaths.map((s) => ({
    url: `${base}${s.path}`,
    changeFrequency: 'weekly',
    priority: s.priority,
  }));
  try {
    const products = await getProducts();
    for (const p of products) {
      entries.push({
        url: `${base}/products/${p.slug}`,
        lastModified: new Date((p as any).updatedAt || (p as any).createdAt || new Date()),
        changeFrequency: 'weekly',
        priority: 0.8,
      });
    }
  } catch {}
  return entries;
}
