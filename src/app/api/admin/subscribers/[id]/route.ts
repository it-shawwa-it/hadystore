import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/store';
import * as schema from '@/db/schema';

export const dynamic = 'force-dynamic';

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = await db();
  await d.delete(schema.subscribers).where(eq(schema.subscribers.id, Number(id)));
  return NextResponse.json({ ok: true });
}
