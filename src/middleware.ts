import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';
import { sessionSecretString } from './lib/secret';

export const SESSION_COOKIE = 'admin_session';

async function isAuthed(req: NextRequest, includeQueryToken = false): Promise<boolean> {
  const cookieToken = req.cookies.get(SESSION_COOKIE)?.value;
  const authHeader = req.headers.get('authorization') || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  // توكن ?t= يُقبل لصفحات العرض المباشر فقط (الفاتورة) عند حظر الكوكيز في الإطارات
  const queryToken = includeQueryToken ? req.nextUrl.searchParams.get('t') || '' : '';
  const token = cookieToken || bearerToken || queryToken;
  if (!token) return false;
  try {
    const secret = new TextEncoder().encode(sessionSecretString());
    await jwtVerify(token, secret);
    return true;
  } catch {
    return false;
  }
}

function nextWithPath(req: NextRequest): NextResponse {
  const res = NextResponse.next();
  res.headers.set('x-pathname', req.nextUrl.pathname);
  return res;
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isApi = pathname.startsWith('/api/admin');
  const isLogin =
    pathname === '/admin/login' ||
    pathname === '/api/admin/login' ||
    pathname === '/admin/reset-password' ||
    pathname === '/api/admin/reset-password';
  if (!isApi && !pathname.startsWith('/admin')) return nextWithPath(req);
  if (isLogin) return nextWithPath(req);

  // حماية CSRF خفيفة: أي تعديل إداري عبر API يجب أن يأتي من نفس أصل الموقع
  // (مهم لأن كوكي الجلسة SameSite=None في الإنتاج للعمل داخل إطارات المعاينة)
  if (isApi && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const origin = req.headers.get('origin');
    if (origin) {
      try {
        const o = new URL(origin);
        const fwd = (req.headers.get('x-forwarded-host') || '').split(',')[0].trim();
        const allowed = [req.nextUrl.host, fwd].filter(Boolean);
        if (!allowed.includes(o.host))
          return NextResponse.json({ error: 'طلب غير مصرح من مصدر خارجي' }, { status: 403 });
      } catch {
        return NextResponse.json({ error: 'Origin غير صالح' }, { status: 403 });
      }
    }
  }

  const isInvoicePage = /^\/admin\/orders\/[^/]+\/invoice\/?$/.test(pathname);
  if (await isAuthed(req, isInvoicePage)) return nextWithPath(req);

  if (isApi) return NextResponse.json({ error: 'غير مصرح — سجّل الدخول أولاً' }, { status: 401 });

  // الفاتورة صفحة خادم ببيانات حقيقية: حارس خادمي نظيف (307) قبل أي بثّ للصفحة
  if (isInvoicePage) {
    const url = req.nextUrl.clone();
    url.pathname = '/admin/login';
    url.searchParams.set('next', pathname);
    url.searchParams.delete('t');
    return NextResponse.redirect(url);
  }
  // صفحات اللوحة (غلاف فقط — كل البيانات عبر APIs المحمية):
  // نمرّرها ونفرض الدخول من الـ layout (عميل، يدعم Bearer) ومن صفحات الخادم (الفاتورة)
  // حتى تعمل اللوحة داخل إطارات المعاينة حتى لو حظر المتصفح كوكي الجلسة تماماً.
  return nextWithPath(req);
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml|webmanifest)$).*)',
  ],
};
