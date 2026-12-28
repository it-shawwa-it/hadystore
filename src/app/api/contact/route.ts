import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/store';
import * as schema from '@/db/schema';
import { isEgyptianPhone, normalizePhone } from '@/lib/format';
import { rateLimit, clientIp } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

/** استقبال رسائل نموذج «تواصل معنا» وحفظها في صندوق وارد الإدارة */
export async function POST(req: NextRequest) {
  if (!rateLimit(`contact:${clientIp(req)}`, 5, 600000))
    return NextResponse.json({ error: 'أرسلت رسائل كثيرة — انتظر قليلاً ثم حاول مرة أخرى' }, { status: 429 });
  const body = await req.json().catch(() => ({}));
  const name = String(body.name || '').trim();
  const phone = String(body.phone || '').trim();
  const subject = String(body.subject || '').trim().slice(0, 120) || null;
  const message = String(body.message || '').trim();
  if (name.length < 2) return NextResponse.json({ error: 'اكتب اسمك الكامل' }, { status: 400 });
  if (!isEgyptianPhone(phone)) return NextResponse.json({ error: 'رقم الهاتف غير صحيح — يجب أن يكون رقم موبايل مصري (01xxxxxxxxx)' }, { status: 400 });
  if (message.length < 5) return NextResponse.json({ error: 'اكتب رسالتك (5 أحرف على الأقل)' }, { status: 400 });
  if (message.length > 2000) return NextResponse.json({ error: 'الرسالة طويلة جداً' }, { status: 400 });
  const d = await db();
  await d.insert(schema.messages).values({ name: name.slice(0, 120), phone: normalizePhone(phone), subject, message });
  return NextResponse.json({ ok: true });
}
