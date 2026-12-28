import { NextRequest, NextResponse } from 'next/server';
import { db, getSettings } from '@/lib/store';
import * as schema from '@/db/schema';
import { SETTINGS_KEYS } from '@/lib/data';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(await getSettings());
}

export async function PUT(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const d = await db();
  const allowed = new Set<string>([...SETTINGS_KEYS]);
  // مفاتيح الشحن لكل محافظة
  for (const k of Object.keys(body)) {
    if (k.startsWith('shipping:')) allowed.add(k);
  }
  const rows = Object.entries(body)
    .filter(([k]) => allowed.has(k))
    .map(([key, value]) => ({ key, value: String(value ?? '') }));
  for (const r of rows) {
    await d.insert(schema.storeSettings).values(r).onConflictDoUpdate({ target: schema.storeSettings.key, set: { value: r.value } });
  }
  return NextResponse.json({ ok: true });
}
