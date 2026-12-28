import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/store';
import * as schema from '@/db/schema';

export const dynamic = 'force-dynamic';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const d = await db();
  const patch: any = {};
  if (body.code !== undefined) patch.code = String(body.code).trim().toUpperCase();
  if (body.type !== undefined) patch.type = body.type === 'fixed' ? 'fixed' : 'percent';
  if (body.value !== undefined) patch.value = Number(body.value);
  if (body.minOrder !== undefined) patch.minOrder = Number(body.minOrder);
  if (body.maxUses !== undefined) patch.maxUses = body.maxUses ? Number(body.maxUses) : null;
  if (body.isActive !== undefined) patch.isActive = body.isActive === true;
  if (body.expiresAt !== undefined) patch.expiresAt = body.expiresAt ? new Date(body.expiresAt) : null;
  const [c] = await d.update(schema.coupons).set(patch).where(eq(schema.coupons.id, Number(id))).returning();
  if (!c) return NextResponse.json({ error: 'الكوبون غير موجود' }, { status: 404 });
  return NextResponse.json({ ok: true, coupon: c });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = await db();
  await d.delete(schema.coupons).where(eq(schema.coupons.id, Number(id)));
  return NextResponse.json({ ok: true });
}
