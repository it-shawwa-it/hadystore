import { NextRequest, NextResponse } from 'next/server';
import { eq, desc } from 'drizzle-orm';
import { db } from '@/lib/store';
import * as schema from '@/db/schema';

export const dynamic = 'force-dynamic';

export async function GET() {
  const d = await db();
  return NextResponse.json(await d.select().from(schema.coupons).orderBy(desc(schema.coupons.createdAt)));
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const code = String(body.code || '').trim().toUpperCase();
  if (!code) return NextResponse.json({ error: 'كود الخصم مطلوب' }, { status: 400 });
  const type = body.type === 'fixed' ? 'fixed' : 'percent';
  const value = Number(body.value);
  if (!value || value <= 0) return NextResponse.json({ error: 'قيمة الخصم غير صحيحة' }, { status: 400 });
  if (type === 'percent' && value > 100) return NextResponse.json({ error: 'النسبة لا يمكن أن تتجاوز 100%' }, { status: 400 });
  const d = await db();
  const [c] = await d
    .insert(schema.coupons)
    .values({
      code,
      type,
      value,
      minOrder: Number(body.minOrder || 0),
      maxUses: body.maxUses ? Number(body.maxUses) : null,
      isActive: body.isActive !== false,
      expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
    })
    .returning();
  return NextResponse.json({ ok: true, coupon: c });
}
