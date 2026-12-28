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
  if (body.name !== undefined) patch.name = String(body.name);
  if (body.text !== undefined) patch.text = String(body.text);
  if (body.rating !== undefined) patch.rating = Number(body.rating);
  if (body.isActive !== undefined) patch.isActive = body.isActive === true;
  const [t] = await d.update(schema.testimonials).set(patch).where(eq(schema.testimonials.id, Number(id))).returning();
  if (!t) return NextResponse.json({ error: 'غير موجود' }, { status: 404 });
  return NextResponse.json({ ok: true, testimonial: t });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = await db();
  await d.delete(schema.testimonials).where(eq(schema.testimonials.id, Number(id)));
  return NextResponse.json({ ok: true });
}
