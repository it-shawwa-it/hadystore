import { NextRequest, NextResponse } from 'next/server';
import { eq, desc, like, or, and } from 'drizzle-orm';
import { db } from '@/lib/store';
import * as schema from '@/db/schema';
import { receiptAccessUrl } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const status = sp.get('status');
  const search = sp.get('search');
  const d = await db();
  const conditions: any[] = [];
  if (status) conditions.push(eq(schema.orders.status, status as any));
  if (search)
    conditions.push(
      or(
        like(schema.orders.orderNumber, `%${search}%`),
        like(schema.orders.phone, `%${search}%`),
        like(schema.orders.customerName, `%${search}%`),
      ),
    );
  let q = d.select().from(schema.orders);
  if (conditions.length) q = q.where(and(...conditions));
  const rows = await q.orderBy(desc(schema.orders.createdAt)).limit(200);
  const out = [];
  for (const o of rows) {
    const items = await d.select().from(schema.orderItems).where(eq(schema.orderItems.orderId, o.id));
    let receiptUrl: string | null = null;
    if (o.receiptMediaId) {
      const mediaRows = await d.select().from(schema.media).where(eq(schema.media.id, o.receiptMediaId)).limit(1);
      if (mediaRows.length) receiptUrl = await receiptAccessUrl(mediaRows[0]);
    }
    out.push({ ...o, items, receiptUrl });
  }
  return NextResponse.json(out);
}
