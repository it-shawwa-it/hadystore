import { NextRequest } from 'next/server';

// محدد معدل بسيط في الذاكرة (مناسب لنسخة خادم واحد).
// في بيئة serverless متعددة النسخ يُفضّل استخدام تخزين مركزي،
// لكنه يظل حاجزاً فعّالاً ضد الهجمات المتكررة من نفس الـ IP.
const buckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || now > b.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    if (buckets.size > 10000) {
      for (const [k, v] of buckets) if (now > v.resetAt) buckets.delete(k);
    }
    return true;
  }
  if (b.count >= max) return false;
  b.count++;
  return true;
}

export function clientIp(req: NextRequest): string {
  const fwd = req.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  return req.headers.get('x-real-ip') || 'unknown';
}
