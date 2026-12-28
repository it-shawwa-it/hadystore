import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';
import { sessionSecretString } from './lib/secret';

export const SESSION_COOKIE = 'admin_session';

async function isAuthed(req: NextRequest): Promise<boolean> {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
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

  if (await isAuthed(req)) return nextWithPath(req);

  if (isApi) return NextResponse.json({ error: 'غير مصرح — سجّل الدخول أولاً' }, { status: 401 });
  const url = req.nextUrl.clone();
  url.pathname = '/admin/login';
  url.searchParams.set('next', pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml|webmanifest)$).*)',
  ],
};
