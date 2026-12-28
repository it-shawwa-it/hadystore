import { sessionSecretString } from './secret';
import { SignJWT, jwtVerify } from 'jose';
import { scryptSync, randomBytes, timingSafeEqual } from 'crypto';
import { cookies, headers } from 'next/headers';

export const SESSION_COOKIE = 'admin_session';

// سمات كوكي الجلسة حسب بروتوكول الطلب الفعلي:
// - HTTPS (أو خلف بروكسي أنهى TLS): SameSite=None + Secure لتعمل الجلسة داخل إطارات المعاينة cross-site
// - HTTP مباشر (تطوير محلي): SameSite=Lax دون Secure حتى يحفظ المتصفح الكوكي أصلاً
export function sessionCookieAttrs(req: { headers: Headers; nextUrl?: { protocol?: string; host?: string } }): { sameSite: 'none' | 'lax'; secure: boolean; partitioned: boolean } {
  const proto = (req.headers.get('x-forwarded-proto') || '').split(',')[0].trim().toLowerCase();
  const host = (req.headers.get('x-forwarded-host') || req.headers.get('host') || req.nextUrl?.host || '')
    .split(',')[0].split(':')[0].trim().toLowerCase();
  const isLoopback = host === 'localhost' || host === '127.0.0.1' || host === '::1' || host.endsWith('.localhost');
  const https = proto === 'https' || req.nextUrl?.protocol === 'https:';
  // تطوير محلي مباشر فقط: Lax بلا Secure حتى يحفظ المتصفح الكوكي على HTTP
  if (isLoopback && !https) return { sameSite: 'lax', secure: false, partitioned: false };
  // أي مضيف عام في الإنتاج (نطاق المعاينة، Vercel، سيرفر عميل):
  // الواجهة للمتصفح HTTPS دائماً حتى لو كانت قفزة البروكسي الداخلية HTTP —
  // لذلك SameSite=None + Secure إلزامي وإلا حُجب الكوكي داخل الإطارات ورجع المستخدم لصفحة الدخول.
  // Partitioned (CHIPS): بدونها ترفض المتصفحات الحديثة تخزين كوكي الطرف الثالث
  // داخل الإطارات (حتى مع SameSite=None) عندما يكون حظر كوكيز الطرف الثالث مفعّلاً —
  // مع Partitioned يُحفظ الكوكي مقسّماً حسب النطاق الأب ويُرسل داخل إطار المعاينة طبيعياً.
  if (https || process.env.NODE_ENV === 'production') return { sameSite: 'none', secure: true, partitioned: true };
  return { sameSite: 'lax', secure: false, partitioned: false };
}

function secret(): Uint8Array {
  const s = sessionSecretString();
  return new TextEncoder().encode(s);
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  try {
    const [salt, hash] = stored.split(':');
    if (!salt || !hash) return false;
    const candidate = scryptSync(password, salt, 64);
    const expected = Buffer.from(hash, 'hex');
    return candidate.length === expected.length && timingSafeEqual(candidate, expected);
  } catch {
    return false;
  }
}

export async function signSession(payload: { id: number; email: string }): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret());
}

export async function verifySessionToken(token: string): Promise<{ id: number; email: string } | null> {
  try {
    const { payload } = await jwtVerify(token, secret());
    if (typeof payload.id !== 'number' || typeof payload.email !== 'string') return null;
    return { id: payload.id, email: payload.email };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<{ id: number; email: string } | null> {
  const store = await cookies();
  const cookieToken = store.get(SESSION_COOKIE)?.value;
  if (cookieToken) {
    const s = await verifySessionToken(cookieToken);
    if (s) return s;
  }
  // احتياط: توكن Bearer يُرسله العميل فقط عندما يحظر المتصفح كوكيز الجلسة
  // (إطارات المعاينة cross-site) — نفس التوكن الموقّع ونفس انتهاء الصلاحية.
  try {
    const auth = (await headers()).get('authorization') || '';
    const bearer = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
    if (bearer) return verifySessionToken(bearer);
  } catch {}
  return null;
}

export async function requireAdmin(): Promise<{ id: number; email: string } | null> {
  return getSession();
}
