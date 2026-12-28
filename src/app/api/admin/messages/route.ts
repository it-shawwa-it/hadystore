import { NextResponse } from 'next/server';
import { desc } from 'drizzle-orm';
import { db } from '@/lib/store';
import * as schema from '@/db/schema';

export const dynamic = 'force-dynamic';

export async function GET() {
  const d = await db();
  const rows = await d.select().from(schema.messages).orderBy(desc(schema.messages.id)).limit(200);
  return NextResponse.json(rows);
}
