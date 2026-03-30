import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/lib/constants';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip login page and static assets
  if (
    pathname === '/login' ||
    pathname === '/' ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  const cookieValue = request.cookies.get(SESSION_COOKIE)?.value;

  if (!cookieValue) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  let session: { userType?: string } | null = null;
  try {
    session = JSON.parse(decodeURIComponent(cookieValue));
  } catch {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (!session) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Super admin routes
  if (pathname.startsWith('/super-admin')) {
    if (session.userType !== 'super_admin') {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  // Enterprise admin routes
  if (pathname.startsWith('/enterprise')) {
    if (session.userType !== 'enterprise_admin') {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
