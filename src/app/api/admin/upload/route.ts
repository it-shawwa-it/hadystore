import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/store';
import { saveImage } from '@/lib/storage';

export const dynamic = 'force-dynamic';

const MAX_SIZE = 2 * 1024 * 1024; // 2MB

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const data = String(body.data || '');
  const mime = String(body.mime || '');
  if (!data || !mime.startsWith('image/'))
    return NextResponse.json({ error: 'ملف صورة غير صحيح' }, { status: 400 });
  const buf = Buffer.from(data, 'base64');
  if (buf.length > MAX_SIZE)
    return NextResponse.json({ error: 'حجم الصورة يتجاوز 2 ميجابايت' }, { status: 400 });
  const d = await db();
  const url = await saveImage(d, data, mime);
  return NextResponse.json({ ok: true, url });
}
