import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

export const SESSION_COOKIE = 'admin_session';

async function isAuthed(req: NextRequest): Promise<boolean> {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return false;
  try {
    const secret = new TextEncoder().encode(process.env.AUTH_SECRET || 'dev-only-secret-change-in-production-32chars');
    await jwtVerify(token, secret);
    return true;
  } catch {
    return false;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isApi = pathname.startsWith('/api/admin');
  const isLogin = pathname === '/admin/login' || pathname === '/api/admin/login';
  if (!isApi && !pathname.startsWith('/admin')) return NextResponse.next();
  if (isLogin) return NextResponse.next();

  if (await isAuthed(req)) return NextResponse.next();

  if (isApi) return NextResponse.json({ error: 'غير مصرح — سجّل الدخول أولاً' }, { status: 401 });
  const url = req.nextUrl.clone();
  url.pathname = '/admin/login';
  url.searchParams.set('next', pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};
