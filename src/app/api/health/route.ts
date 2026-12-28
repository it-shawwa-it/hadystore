import { NextResponse } from 'next/server';
import { db } from '@/lib/store';
import * as schema from '@/db/schema';

export const dynamic = 'force-dynamic';

/** فحص صحة سريع لمراقبة النشر (uptime) — بدون أي بيانات حساسة */
export async function GET() {
  let database = false;
  try {
    const d = await db();
    await d.select({ id: schema.storeSettings.key }).from(schema.storeSettings).limit(1);
    database = true;
  } catch {}
  return NextResponse.json(
    { status: database ? 'ok' : 'degraded', database, timestamp: new Date().toISOString() },
    { status: database ? 200 : 503 },
  );
}
