import { NextResponse } from 'next/server';
import { getSettings } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET() {
  const s = await getSettings();
  // إخفاء المفاتيح الداخلية عن الواجهة العامة
  const pub: Record<string, string> = {};
  for (const [k, v] of Object.entries(s)) {
    if (!k.startsWith('internal:')) pub[k] = v;
  }
  return NextResponse.json(pub);
}
