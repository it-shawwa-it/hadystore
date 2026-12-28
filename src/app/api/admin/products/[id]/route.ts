import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/store';
import * as schema from '@/db/schema';
import { slugify } from '@/lib/format';
import { deleteByUrl } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const d = await db();
  const pid = Number(id);

  const patch: any = { updatedAt: new Date() };
  if (body.name !== undefined) patch.name = String(body.name);
  if (body.slug !== undefined) patch.slug = slugify(String(body.slug)) || patch.slug;
  if (body.categoryId !== undefined) patch.categoryId = Number(body.categoryId);
  if (body.price !== undefined) patch.price = Number(body.price);
  if (body.oldPrice !== undefined) patch.oldPrice = body.oldPrice ? Number(body.oldPrice) : null;
  if (body.stock !== undefined) patch.stock = Number(body.stock);
  if (body.description !== undefined) patch.description = String(body.description);
  if (body.sizes !== undefined) patch.sizes = Array.isArray(body.sizes) ? body.sizes.map(String) : [];
  if (body.colors !== undefined) patch.colors = Array.isArray(body.colors) ? body.colors.map(String) : [];
  if (body.sku !== undefined) patch.sku = String(body.sku);
  if (body.isActive !== undefined) patch.isActive = body.isActive === true;
  if (body.isFeatured !== undefined) patch.isFeatured = body.isFeatured === true;

  const [p] = await d.update(schema.products).set(patch).where(eq(schema.products.id, pid)).returning();
  if (!p) return NextResponse.json({ error: 'المنتج غير موجود' }, { status: 404 });

  if (Array.isArray(body.images)) {
    await d.delete(schema.productImages).where(eq(schema.productImages.productId, pid));
    if (body.images.length) {
      await d.insert(schema.productImages).values(body.images.map((url: string, i: number) => ({ productId: pid, url, sortOrder: i })));
    }
  }
  return NextResponse.json({ ok: true, product: p });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = await db();
  const images = await d.select().from(schema.productImages).where(eq(schema.productImages.productId, Number(id)));
  await d.delete(schema.productImages).where(eq(schema.productImages.productId, Number(id)));
  await d.delete(schema.products).where(eq(schema.products.id, Number(id)));
  for (const img of images) await deleteByUrl(d, img.url);
  return NextResponse.json({ ok: true });
}
