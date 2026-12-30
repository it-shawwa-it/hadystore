import { eq, desc, asc, and, gte, lte, like, or, sql, inArray } from 'drizzle-orm';
import { getDb } from '@/db';
import * as schema from '@/db/schema';
import { ensureSeed } from './seed';
import { DEFAULT_SETTINGS, GOVERNORATES } from './data';

export async function db() {
  const d = await getDb();
  await ensureSeed(d);
  return d;
}

export async function getSettings(): Promise<Record<string, string>> {
  const d = await db();
  const rows = await d.select().from(schema.storeSettings);
  const out: Record<string, string> = { ...DEFAULT_SETTINGS };
  for (const r of rows) out[r.key] = r.value;
  return out;
}

export async function getShipping(governorate: string): Promise<number> {
  const s = await getSettings();
  const v = s[`shipping:${governorate}`];
  if (v !== undefined) return Number(v) || 0;
  return GOVERNORATES.find((g) => g.name === governorate)?.shipping ?? 0;
}

export async function getCategories() {
  const d = await db();
  const cats = await d.select().from(schema.categories).orderBy(asc(schema.categories.sortOrder));
  const counts = await d
    .select({ categoryId: schema.products.categoryId, count: sql<number>`count(*)` })
    .from(schema.products)
    .where(eq(schema.products.isActive, true))
    .groupBy(schema.products.categoryId);
  const map = new Map(counts.map((c: any) => [c.categoryId, Number(c.count)]));
  return cats.map((c: any) => ({ ...c, productCount: map.get(c.id) || 0 }));
}

export async function getProducts(opts: {
  categorySlug?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  featuredOnly?: boolean;
  limit?: number;
  includeInactive?: boolean;
} = {}) {
  const d = await db();
  const conditions: any[] = [];
  if (!opts.includeInactive) conditions.push(eq(schema.products.isActive, true));
  if (opts.featuredOnly) conditions.push(eq(schema.products.isFeatured, true));
  if (opts.search) conditions.push(like(schema.products.name, `%${opts.search}%`));
  if (opts.minPrice !== undefined) conditions.push(gte(schema.products.price, opts.minPrice));
  if (opts.maxPrice !== undefined) conditions.push(lte(schema.products.price, opts.maxPrice));

  let query = d.select().from(schema.products);
  if (conditions.length) query = query.where(and(...conditions));
  if (opts.sort === 'price-asc') query = query.orderBy(asc(schema.products.price));
  else if (opts.sort === 'price-desc') query = query.orderBy(desc(schema.products.price));
  else query = query.orderBy(desc(schema.products.createdAt));
  if (opts.limit) query = query.limit(opts.limit);

  let rows = await query;
  if (opts.categorySlug) {
    const cat = await d.select().from(schema.categories).where(eq(schema.categories.slug, opts.categorySlug)).limit(1);
    if (cat.length) rows = rows.filter((p: any) => p.categoryId === cat[0].id);
    else rows = [];
  }
  return attachImages(d, rows);
}

export async function getProductBySlug(slug: string, includeInactive = false) {
  const d = await db();
  const rows = await d.select().from(schema.products).where(eq(schema.products.slug, slug)).limit(1);
  if (!rows.length) return null;
  const p = rows[0];
  if (!includeInactive && !p.isActive) return null;
  const [withImages] = await attachImages(d, [p]);
  const cat = await d.select().from(schema.categories).where(eq(schema.categories.id, p.categoryId)).limit(1);
  return { ...withImages, category: cat[0] || null };
}

export async function getRelated(product: any, limit = 4) {
  const d = await db();
  const rows = await d
    .select()
    .from(schema.products)
    .where(and(eq(schema.products.categoryId, product.categoryId), eq(schema.products.isActive, true)))
    .limit(limit + 1);
  const filtered = rows.filter((p: any) => p.id !== product.id).slice(0, limit);
  return attachImages(d, filtered);
}

async function attachImages(d: any, products: any[]) {
  if (!products.length) return products;
  const ids = products.map((p) => p.id);
  const images = await d
    .select()
    .from(schema.productImages)
    .where(inArray(schema.productImages.productId, ids))
    .orderBy(asc(schema.productImages.sortOrder));
  const map = new Map<number, any[]>();
  for (const img of images) {
    if (!map.has(img.productId)) map.set(img.productId, []);
    map.get(img.productId)!.push(img);
  }
  return products.map((p) => ({ ...p, images: map.get(p.id) || [] }));
}

export async function getTestimonials() {
  const d = await db();
  return d.select().from(schema.testimonials).where(eq(schema.testimonials.isActive, true)).orderBy(desc(schema.testimonials.createdAt));
}

export async function validateCoupon(code: string, subtotal: number) {
  const d = await db();
  const rows = await d.select().from(schema.coupons).where(eq(schema.coupons.code, code.trim().toUpperCase())).limit(1);
  if (!rows.length) return { ok: false as const, error: 'كود الخصم غير موجود' };
  const c = rows[0];
  if (!c.isActive) return { ok: false as const, error: 'كود الخصم غير مفعّل' };
  if (c.expiresAt && new Date(c.expiresAt) < new Date()) return { ok: false as const, error: 'انتهت صلاحية كود الخصم' };
  if (c.maxUses !== null && c.usedCount >= c.maxUses) return { ok: false as const, error: 'تم استهلاك كود الخصم بالكامل' };
  if (subtotal < c.minOrder) return { ok: false as const, error: `الكود يتطلب طلباً بقيمة ${c.minOrder} ج.م على الأقل` };
  const discount = c.type === 'percent' ? Math.round((subtotal * c.value) / 100) : Math.min(c.value, subtotal);
  return { ok: true as const, coupon: c, discount };
}


/** التقييمات المعتمدة لمنتج + متوسطها وعددها (لعرضها في صفحة المنتج) */
export async function getProductReviews(productId: number) {
  const d = await db();
  const rows = await d
    .select()
    .from(schema.productReviews)
    .where(and(eq(schema.productReviews.productId, productId), eq(schema.productReviews.isApproved, true)))
    .orderBy(desc(schema.productReviews.id))
    .limit(50);
  const count = rows.length;
  const avg = count ? Math.round((rows.reduce((sum: number, r: any) => sum + r.rating, 0) / count) * 10) / 10 : 0;
  return { reviews: rows, count, avg };
}
