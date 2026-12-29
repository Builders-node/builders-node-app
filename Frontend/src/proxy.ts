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

/**
 * Where analytics and ad cookies need a yes before they run: the EU and EEA,
 * the UK and Switzerland (GDPR and its copies), and Quebec (Law 25). Read by
 * the analytics script in the root layout through the bn_region cookie.
 */
const OPT_IN_COUNTRIES = new Set([
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU',
  'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH',
]);

function consentRegion(request: NextRequest): 'optin' | 'optout' {
  const country = request.headers.get('x-vercel-ip-country')?.toUpperCase();
  const region = request.headers.get('x-vercel-ip-country-region')?.toUpperCase();
  // Without a location (local runs, other hosts) ask first.
  if (!country) return 'optin';
  if (OPT_IN_COUNTRIES.has(country)) return 'optin';
  if (country === 'CA' && region === 'QC') return 'optin';
  return 'optout';
}

/** Set the region cookie once, on the visitor's first page. */
function withRegion(request: NextRequest, response: NextResponse): NextResponse {
  if (!request.cookies.has('bn_region')) {
    response.cookies.set('bn_region', consentRegion(request), {
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
      sameSite: 'lax',
      secure: request.nextUrl.protocol === 'https:',
    });
  }
  return response;
}

export function proxy(request: NextRequest) {
  const host = (request.headers.get('host') ?? '').split(':')[0];
  const { pathname, searchParams } = request.nextUrl;

  const isCa = CA_HOSTS.has(host) || (!APEX_HOSTS.has(host) && searchParams.get('site') === 'ca');
  if (isCa) {
    if (pathname === '/ca' || pathname.startsWith('/ca/')) return withRegion(request, NextResponse.next());
    const url = request.nextUrl.clone();
    url.pathname = `/ca${pathname === '/' ? '' : pathname}`;
    return withRegion(request, NextResponse.rewrite(url));
  }
  if (pathname === '/ca' || pathname.startsWith('/ca/')) {
    const url = request.nextUrl.clone();
    url.pathname = '/';
    return NextResponse.redirect(url);
  }
  return withRegion(request, NextResponse.next());
}

export const config = {
  // Pages only: skip Next's own files, API-free static files and anything with
  // an extension (images, the guide files, robots.txt…).
  matcher: ['/((?!_next/|.*\\..*).*)'],
};
