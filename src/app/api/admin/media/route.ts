import { NextResponse } from 'next/server';
import { desc } from 'drizzle-orm';
import { db } from '@/lib/store';
import * as schema from '@/db/schema';

export const dynamic = 'force-dynamic';

/** قائمة كل الوسائط المرفوعة (صور منتجات + إيصالات دفع) لإدارة الملفات من اللوحة */
export async function GET() {
  const d = await db();
  const rows = await d.select().from(schema.media).orderBy(desc(schema.media.id)).limit(500);
  return NextResponse.json(
    rows.map((r: any) => ({
      id: r.id,
      kind: r.kind || 'image',
      mime: r.mime || '',
      url: r.kind === 'receipt' ? `/api/media/${r.id}` : r.url || `/api/media/${r.id}`,
      hasData: Boolean(r.data),
      createdAt: r.createdAt,
    })),
  );
}
