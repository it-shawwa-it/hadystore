import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/store';
import * as schema from '@/db/schema';
import { deleteByUrl, deleteMediaById } from '@/lib/storage';

export const dynamic = 'force-dynamic';

/** حذف ملف وسائط نهائياً (الصف + الملف الفعلي من التخزين) */
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const numId = Number(id);
  const d = await db();
  const rows = await d.select().from(schema.media).where(eq(schema.media.id, numId)).limit(1);
  if (!rows.length) return NextResponse.json({ error: 'الملف غير موجود' }, { status: 404 });
  const row = rows[0];
  if (row.url) await deleteByUrl(d, row.url).catch(() => {});
  await deleteMediaById(d, numId).catch(() => {});
  await d.delete(schema.media).where(eq(schema.media.id, numId)).catch(() => {});
  return NextResponse.json({ ok: true });
}
