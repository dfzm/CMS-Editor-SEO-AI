import { NextRequest, NextResponse } from 'next/server';
import { decrypt } from '@/cms/auth/session';

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Protect /cms and /api/cms routes
  const isCmsRoute = pathname.startsWith('/cms');
  const isCmsApiRoute = pathname.startsWith('/api/cms');
  
  if (isCmsRoute || isCmsApiRoute) {
    const sessionCookie = req.cookies.get('cms_session')?.value;
    const session = sessionCookie ? await decrypt(sessionCookie) : null;

    if (pathname === '/cms/login') {
      if (session) {
        const url = req.nextUrl.clone();
        url.pathname = '/cms';
        return NextResponse.redirect(url);
      }
      return NextResponse.next();
    }

    if (!session) {
      if (isCmsApiRoute) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      // Redirect to login
      const url = req.nextUrl.clone();
      url.pathname = '/cms/login';
      return NextResponse.redirect(url);
    }
    
    // Set headers with role for downstream API checks if needed
    const response = NextResponse.next();
    response.headers.set('x-user-role', session.role);
    response.headers.set('x-user-id', session.userId);
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/cms/:path*', '/api/cms/:path*'],
};
