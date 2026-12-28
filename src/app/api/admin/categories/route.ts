import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db, getCategories } from '@/lib/store';
import * as schema from '@/db/schema';
import { slugify } from '@/lib/format';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(await getCategories());
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const name = String(body.name || '').trim();
  if (!name) return NextResponse.json({ error: 'اسم القسم مطلوب' }, { status: 400 });
  const d = await db();
  const slug = slugify(body.slug || name) || `cat-${Date.now()}`;
  const [c] = await d
    .insert(schema.categories)
    .values({ name, slug, description: String(body.description || ''), image: String(body.image || ''), sortOrder: Number(body.sortOrder || 0) })
    .returning();
  return NextResponse.json({ ok: true, category: c });
}
