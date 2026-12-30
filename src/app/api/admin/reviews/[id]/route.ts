import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/store';
import * as schema from '@/db/schema';

export const dynamic = 'force-dynamic';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const d = await db();
  await d.update(schema.productReviews).set({ isApproved: body.isApproved === true }).where(eq(schema.productReviews.id, Number(id)));
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = await db();
  await d.delete(schema.productReviews).where(eq(schema.productReviews.id, Number(id)));
  return NextResponse.json({ ok: true });
}
