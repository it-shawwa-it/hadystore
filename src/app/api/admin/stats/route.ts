import { NextResponse } from 'next/server';
import { eq, sql, desc, lt, gte } from 'drizzle-orm';
import { db } from '@/lib/store';
import * as schema from '@/db/schema';

export const dynamic = 'force-dynamic';

export async function GET() {
  const d = await db();
  const now = new Date();
  const startOfDay = new Date(now); startOfDay.setHours(0, 0, 0, 0);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const start14 = new Date(now); start14.setDate(now.getDate() - 13); start14.setHours(0, 0, 0, 0);

  const sales = await d
    .select({ total: sql<number>`coalesce(sum(${schema.orders.total}),0)` })
    .from(schema.orders)
    .where(eq(schema.orders.status, 'delivered'));
  const countRow = (r: any[]) => Number(r[0]?.n || 0);
  const todayOrders = countRow(await d.select({ n: sql<number>`count(*)` }).from(schema.orders).where(sql`${schema.orders.createdAt} >= ${startOfDay}`));
  const monthOrders = countRow(await d.select({ n: sql<number>`count(*)` }).from(schema.orders).where(sql`${schema.orders.createdAt} >= ${startOfMonth}`));
  const newOrders = countRow(await d.select({ n: sql<number>`count(*)` }).from(schema.orders).where(eq(schema.orders.status, 'new')));
  const unreadMessages = countRow(await d.select({ n: sql<number>`count(*)` }).from(schema.messages).where(eq(schema.messages.isRead, false)));
  const pendingReviews = countRow(await d.select({ n: sql<number>`count(*)` }).from(schema.productReviews).where(eq(schema.productReviews.isApproved, false)));
  const productsCount = countRow(await d.select({ n: sql<number>`count(*)` }).from(schema.products));
  const subscribersCount = countRow(await d.select({ n: sql<number>`count(*)` }).from(schema.subscribers));

  const lowStock = await d
    .select()
    .from(schema.products)
    .where(lt(schema.products.stock, 10))
    .orderBy(sql`${schema.products.stock} ASC`)
    .limit(10);
  const topProducts = await d
    .select({ name: schema.orderItems.productName, qty: sql<number>`sum(${schema.orderItems.quantity})` })
    .from(schema.orderItems)
    .groupBy(schema.orderItems.productName)
    .orderBy(desc(sql`sum(${schema.orderItems.quantity})`))
    .limit(5);

  // توزيع الطلبات حسب الحالة
  const statusRows = await d
    .select({ status: schema.orders.status, n: sql<number>`count(*)` })
    .from(schema.orders)
    .groupBy(schema.orders.status);
  const ordersByStatus = statusRows.map((r: any) => ({ status: r.status, count: Number(r.n) }));

  // رسم بياني لآخر 14 يوماً (قيمة الطلبات غير الملغاة)
  const dayKey = (dt: Date) => dt.toLocaleDateString('en-CA');
  const chartMap = new Map<string, { date: string; total: number; count: number }>();
  for (let i = 13; i >= 0; i--) {
    const dt = new Date(now); dt.setDate(now.getDate() - i);
    const k = dayKey(dt);
    chartMap.set(k, { date: k, total: 0, count: 0 });
  }
  const chartRowsAll = await d
    .select({ total: schema.orders.total, createdAt: schema.orders.createdAt, status: schema.orders.status })
    .from(schema.orders)
    .where(gte(schema.orders.createdAt, start14));
  for (const r of chartRowsAll) {
    if (r.status === 'cancelled') continue;
    const k = dayKey(new Date(r.createdAt));
    const entry = chartMap.get(k);
    if (entry) { entry.total += Number(r.total || 0); entry.count += 1; }
  }
  const salesChart = [...chartMap.values()];

  // أحدث الطلبات
  const recentRaw = await d.select().from(schema.orders).orderBy(desc(schema.orders.createdAt)).limit(8);
  const recentOrders = [];
  for (const o of recentRaw) {
    const items = await d.select().from(schema.orderItems).where(eq(schema.orderItems.orderId, o.id));
    recentOrders.push({
      id: o.id,
      orderNumber: o.orderNumber,
      customerName: o.customerName,
      governorate: o.governorate,
      total: o.total,
      status: o.status,
      paymentMethod: o.paymentMethod,
      createdAt: o.createdAt,
      itemsCount: items.reduce((s: number, it: any) => s + it.quantity, 0),
    });
  }

  return NextResponse.json({
    totalSales: Number(sales[0]?.total || 0),
    todayOrders,
    monthOrders,
    newOrders,
    unreadMessages,
    pendingReviews,
    productsCount,
    subscribersCount,
    lowStock,
    topProducts,
    ordersByStatus,
    salesChart,
    recentOrders,
  });
}
