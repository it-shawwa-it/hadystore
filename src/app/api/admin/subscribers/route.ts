import { NextResponse } from 'next/server';
import { desc } from 'drizzle-orm';
import { db } from '@/lib/store';
import * as schema from '@/db/schema';

export const dynamic = 'force-dynamic';

export async function GET() {
  const d = await db();
  return NextResponse.json(await d.select().from(schema.subscribers).orderBy(desc(schema.subscribers.createdAt)).limit(500));
}
