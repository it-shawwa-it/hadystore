import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/store';
import * as schema from '@/db/schema';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/auth';
import { receiptAccessUrl } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = await db();
  const rows = await d.select().from(schema.media).where(eq(schema.media.id, Number(id))).limit(1);
  if (!rows.length) return new NextResponse('غير موجود', { status: 404 });
  const row = rows[0];

  // إيصالات الدفع محمية: لا تُعرض إلا لجلسة أدمن صالحة
  if (row.kind === 'receipt') {
    const store = await cookies();
    let session = await verifySessionToken(store.get(SESSION_COOKIE)?.value || '');
    if (!session) {
      const auth = req.headers.get('authorization') || '';
      const bearer = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
      session = await verifySessionToken(bearer || req.nextUrl.searchParams.get('t') || '');
    }
    if (!session) return new NextResponse('غير مصرح', { status: 401 });
    const url = await receiptAccessUrl(row);
    if (url && url.startsWith('http')) return NextResponse.redirect(url);
  }

  if (row.data) {
    const buf = Buffer.from(row.data, 'base64');
    return new NextResponse(buf, {
      headers: {
        'Content-Type': row.mime,
        'Cache-Control': row.kind === 'receipt' ? 'private, no-store' : 'public, max-age=86400',
      },
    });
  }
  if (row.url) return NextResponse.redirect(row.url);
  return new NextResponse('غير موجود', { status: 404 });
}
