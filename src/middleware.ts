import { createServerClient } from '@supabase/ssr';
import { NextRequest, NextResponse } from 'next/server';
import { MEMBER_COOKIE_NAME, verifyMemberToken } from '@/lib/member-auth';

function isAdminHost(host: string): boolean {
  const cleanHost = host.split(':')[0].toLowerCase();
  return (
    cleanHost === 'admin.brightstaryouthclub.com' ||
    cleanHost === 'admin.brightstaryouthclub.com.np' ||
    cleanHost === 'admin.localhost' ||
    cleanHost.startsWith('admin.')
  );
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = (
    request.headers.get('x-forwarded-host') ||
    request.headers.get('host') ||
    ''
  ).toLowerCase();

  // Skip static assets and Next internals
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/images') ||
    pathname === '/favicon.ico'
  ) {
    return NextResponse.next();
  }

  const adminDomain = isAdminHost(host);

  // API routes always pass through untouched
  if (pathname.startsWith('/api')) {
    return NextResponse.next();
  }

  // Member portal route protection (/member/dashboard)
  if (!adminDomain && pathname.startsWith('/member/dashboard')) {
    const token = request.cookies.get(MEMBER_COOKIE_NAME)?.value;
    const session = token ? await verifyMemberToken(token) : null;
    if (!session) {
      const loginUrl = new URL('/member/login', request.url);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // Determine if this request targets the Admin panel
  const cleanHost = host.split(':')[0];
  const isPlatformOrLocalHost =
    cleanHost.includes('localhost') ||
    cleanHost.includes('127.0.0.1') ||
    cleanHost.endsWith('.onrender.com') ||
    cleanHost.endsWith('.netlify.app') ||
    cleanHost.endsWith('.vercel.app');
  const isAdminRoute = adminDomain || pathname.startsWith('/admin');

  if (!isAdminRoute) {
    return NextResponse.next();
  }

  // Only redirect /admin/* to admin subdomain when served on a custom public domain
  if (!adminDomain && !isPlatformOrLocalHost && pathname.startsWith('/admin')) {
    const adminBase = process.env.NEXT_PUBLIC_ADMIN_URL;
    if (adminBase && adminBase.startsWith('http')) {
      try {
        const parsed = new URL(adminBase);
        if (parsed.hostname.startsWith('admin.')) {
          const targetPath = pathname.replace(/^\/admin/, '') || '/';
          return NextResponse.redirect(new URL(targetPath, adminBase));
        }
      } catch {
        // Ignore malformed NEXT_PUBLIC_ADMIN_URL
      }
    }
  }

  // Normalize target path for rewrite when on admin subdomain
  let rewrittenPathname = pathname;
  if (adminDomain) {
    if (pathname === '/login' || pathname === '/admin/login') {
      rewrittenPathname = '/admin/login';
    } else if (!pathname.startsWith('/admin')) {
      rewrittenPathname = pathname === '/' ? '/admin' : `/admin${pathname}`;
    }
  }

  const isLoginPage = rewrittenPathname === '/admin/login';

  // Verify Supabase Auth session for admin routes
  let response = NextResponse.next({ request });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const supabaseReady =
    Boolean(supabaseUrl && supabaseAnonKey) &&
    !supabaseUrl?.includes('your-project-id') &&
    !supabaseAnonKey?.includes('replace-with');

  let user = null;

  if (supabaseReady && supabaseUrl && supabaseAnonKey) {
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    });

    const { data } = await supabase.auth.getUser();
    user = data.user;
  }

  if (!user && !isLoginPage) {
    const redirectPath = adminDomain ? '/login' : '/admin/login';
    return NextResponse.redirect(new URL(redirectPath, request.url));
  }

  if (user && isLoginPage) {
    const dashboardPath = adminDomain ? '/' : '/admin';
    return NextResponse.redirect(new URL(dashboardPath, request.url));
  }

  if (adminDomain && rewrittenPathname !== pathname) {
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = rewrittenPathname;
    const rewriteResponse = NextResponse.rewrite(rewriteUrl);
    response.cookies.getAll().forEach((cookie) => {
      rewriteResponse.cookies.set(cookie.name, cookie.value, cookie);
    });
    return rewriteResponse;
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
