import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/store';
import * as schema from '@/db/schema';
import { slugify } from '@/lib/format';

export const dynamic = 'force-dynamic';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const d = await db();
  const patch: any = {};
  if (body.name !== undefined) patch.name = String(body.name);
  if (body.slug !== undefined) patch.slug = slugify(String(body.slug));
  if (body.description !== undefined) patch.description = String(body.description);
  if (body.image !== undefined) patch.image = String(body.image);
  if (body.sortOrder !== undefined) patch.sortOrder = Number(body.sortOrder);
  const [c] = await d.update(schema.categories).set(patch).where(eq(schema.categories.id, Number(id))).returning();
  if (!c) return NextResponse.json({ error: 'القسم غير موجود' }, { status: 404 });
  return NextResponse.json({ ok: true, category: c });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = await db();
  const used = await d.select().from(schema.products).where(eq(schema.products.categoryId, Number(id))).limit(1);
  if (used.length) return NextResponse.json({ error: 'لا يمكن حذف قسم يحتوي على منتجات' }, { status: 400 });
  await d.delete(schema.categories).where(eq(schema.categories.id, Number(id)));
  return NextResponse.json({ ok: true });
}
