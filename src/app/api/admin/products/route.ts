import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db, getProducts } from '@/lib/store';
import * as schema from '@/db/schema';
import { slugify } from '@/lib/format';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(await getProducts({ includeInactive: true }));
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const name = String(body.name || '').trim();
  if (!name) return NextResponse.json({ error: 'اسم المنتج مطلوب' }, { status: 400 });
  const categoryId = Number(body.categoryId);
  if (!categoryId) return NextResponse.json({ error: 'اختر القسم' }, { status: 400 });
  const price = Number(body.price);
  if (!price || price <= 0) return NextResponse.json({ error: 'السعر غير صحيح' }, { status: 400 });

  const d = await db();
  let slug = slugify(body.slug || name) || `product-${Date.now()}`;
  const existing = await d.select().from(schema.products).where(eq(schema.products.slug, slug)).limit(1);
  if (existing.length) slug = `${slug}-${Date.now()}`;

  const [p] = await d
    .insert(schema.products)
    .values({
      name,
      slug,
      categoryId,
      price,
      oldPrice: body.oldPrice ? Number(body.oldPrice) : null,
      stock: Number(body.stock || 0),
      description: String(body.description || ''),
      sizes: Array.isArray(body.sizes) ? body.sizes.map(String) : [],
      colors: Array.isArray(body.colors) ? body.colors.map(String) : [],
      sku: String(body.sku || ''),
      isActive: body.isActive !== false,
      isFeatured: body.isFeatured === true,
    })
    .returning();

  const images: string[] = Array.isArray(body.images) ? body.images : [];
  if (images.length) {
    await d.insert(schema.productImages).values(images.map((url: string, i: number) => ({ productId: p.id, url, sortOrder: i })));
  }
  return NextResponse.json({ ok: true, product: p });
}
