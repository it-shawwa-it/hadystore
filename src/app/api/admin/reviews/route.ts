import { NextResponse } from 'next/server';
import { desc, eq } from 'drizzle-orm';
import { db, getProducts } from '@/lib/store';
import * as schema from '@/db/schema';

export const dynamic = 'force-dynamic';

export async function GET() {
  const d = await db();
  const [rows, products] = await Promise.all([
    d.select().from(schema.productReviews).orderBy(desc(schema.productReviews.id)).limit(300),
    getProducts({ includeInactive: true }),
  ]);
  const byId = new Map(products.map((p: any) => [p.id, p]));
  return NextResponse.json(
    rows.map((r: any) => ({
      ...r,
      productName: byId.get(r.productId)?.name || 'منتج محذوف',
      productSlug: byId.get(r.productId)?.slug || '',
    })),
  );
}
