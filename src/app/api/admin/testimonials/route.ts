import { NextRequest, NextResponse } from 'next/server';
import { eq, desc } from 'drizzle-orm';
import { db } from '@/lib/store';
import * as schema from '@/db/schema';

export const dynamic = 'force-dynamic';

export async function GET() {
  const d = await db();
  return NextResponse.json(await d.select().from(schema.testimonials).orderBy(desc(schema.testimonials.createdAt)));
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const name = String(body.name || '').trim();
  const text = String(body.text || '').trim();
  if (!name || !text) return NextResponse.json({ error: 'الاسم والرأي مطلوبان' }, { status: 400 });
  const d = await db();
  const [t] = await d
    .insert(schema.testimonials)
    .values({ name, text, rating: Math.min(5, Math.max(1, Number(body.rating || 5))), isActive: body.isActive !== false })
    .returning();
  return NextResponse.json({ ok: true, testimonial: t });
}
