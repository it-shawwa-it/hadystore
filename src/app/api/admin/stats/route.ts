import { NextResponse } from 'next/server';
import { eq, sql, desc, lt } from 'drizzle-orm';
import { db } from '@/lib/store';
import * as schema from '@/db/schema';

export const dynamic = 'force-dynamic';

export async function GET() {
  const d = await db();
  const now = new Date();
  const startOfDay = new Date(now); startOfDay.setHours(0, 0, 0, 0);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const sales = await d
    .select({ total: sql<number>`coalesce(sum(${schema.orders.total}),0)` })
    .from(schema.orders)
    .where(eq(schema.orders.status, 'delivered'));
  const todayOrders = await d.select({ n: sql<number>`count(*)` }).from(schema.orders).where(sql`${schema.orders.createdAt} >= ${startOfDay}`);
  const monthOrders = await d.select({ n: sql<number>`count(*)` }).from(schema.orders).where(sql`${schema.orders.createdAt} >= ${startOfMonth}`);
  const newOrders = await d.select({ n: sql<number>`count(*)` }).from(schema.orders).where(eq(schema.orders.status, 'new'));
  const lowStock = await d
    .select()
    .from(schema.products)
    .where(lt(schema.products.stock, 10))
    .orderBy(ascStock())
    .limit(10);
  const topProducts = await d
    .select({ name: schema.orderItems.productName, qty: sql<number>`sum(${schema.orderItems.quantity})` })
    .from(schema.orderItems)
    .groupBy(schema.orderItems.productName)
    .orderBy(desc(sql`sum(${schema.orderItems.quantity})`))
    .limit(5);

  return NextResponse.json({
    totalSales: Number(sales[0]?.total || 0),
    todayOrders: Number(todayOrders[0]?.n || 0),
    monthOrders: Number(monthOrders[0]?.n || 0),
    newOrders: Number(newOrders[0]?.n || 0),
    lowStock,
    topProducts,
  });
}

function ascStock() {
  return sql`${schema.products.stock} ASC`;
}
