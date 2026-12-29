import { NextResponse, type NextRequest } from 'next/server';

/**
 * ca.buildersnode.com is a separate marketing site served by this same
 * deployment. Its host is mapped onto the /ca route here; on the apex domain,
 * /ca itself goes nowhere.
 *
 * `?site=ca` selects it too, on hosts that can't carry the real name (a
 * Vercel preview, localhost) — never on the apex domain, where a link with the
 * query must not be able to replace the homepage.
 */
const CA_HOSTS = new Set(['ca.buildersnode.com', 'ca.localhost']);
const APEX_HOSTS = new Set(['buildersnode.com', 'www.buildersnode.com']);

export function proxy(request: NextRequest) {
  const host = (request.headers.get('host') ?? '').split(':')[0];
  const { pathname, searchParams } = request.nextUrl;

  const isCa = CA_HOSTS.has(host) || (!APEX_HOSTS.has(host) && searchParams.get('site') === 'ca');
  if (isCa) {
    if (pathname === '/ca' || pathname.startsWith('/ca/')) return NextResponse.next();
    const url = request.nextUrl.clone();
    url.pathname = `/ca${pathname === '/' ? '' : pathname}`;
    return NextResponse.rewrite(url);
  }
  if (pathname === '/ca' || pathname.startsWith('/ca/')) {
    const url = request.nextUrl.clone();
    url.pathname = '/';
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  // Pages only: skip Next's own files, API-free static files and anything with
  // an extension (images, the guide files, robots.txt…).
  matcher: ['/((?!_next/|.*\\..*).*)'],
};
