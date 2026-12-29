/**
 * Next.js config for the Builders Node web app.
 *
 * Moved from Vite. Two choices keep the existing components unchanged:
 *
 *  - Image imports return a plain URL string, as they did under Vite. Next's
 *    default turns them into objects for next/image; every component here
 *    writes `<img src={photo}>`, so the built-in handling is off and the
 *    files are emitted as assets instead.
 *  - The build-time variables keep their VITE_* names, so the values already
 *    set in Vercel and in .env files carry over without renaming. They're
 *    inlined into the client bundle here, as Vite did.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const imageAsset = { type: 'asset' };

/**
 * The policy for scripts, styles, frames and connections, sent as
 * Report-Only for now: browsers log what it would block, nothing breaks.
 * Once the console stays clean in production, rename the header to
 * Content-Security-Policy to enforce it.
 */
/** The API's origin, from the same variable the client uses. */
const API_ORIGIN = (() => {
  try {
    return new URL(process.env.VITE_API_BASE_URL || 'https://api.buildersnode.com').origin;
  } catch {
    return 'https://api.buildersnode.com';
  }
})();

const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.clarity.ms https://*.clarity.ms https://connect.facebook.net https://accounts.google.com",
  "style-src 'self' 'unsafe-inline' https://accounts.google.com",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: https://*.public.blob.vercel-storage.com",
  "font-src 'self' data:",
  `connect-src 'self' ${API_ORIGIN} https://api.buildersnode.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://*.clarity.ms https://www.facebook.com https://connect.facebook.net https://accounts.google.com https://script.google.com`,
  "frame-src 'self' https://accounts.google.com https://www.google.com https://maps.google.com https://www.facebook.com",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self' https://script.google.com",
  "object-src 'none'",
].join('; ');

const SECURITY_HEADERS = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
  { key: 'Content-Security-Policy-Report-Only', value: CSP },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // A self-contained server for the Docker image (see Dockerfile).
  output: process.env.NEXT_OUTPUT_STANDALONE === '1' ? 'standalone' : undefined,
  images: { disableStaticImages: true, unoptimized: true },
  turbopack: {
    root: path.dirname(fileURLToPath(import.meta.url)),
    rules: Object.fromEntries(
      ['png', 'jpg', 'jpeg', 'webp', 'avif', 'gif', 'svg', 'mp4'].map((ext) => [`*.${ext}`, imageAsset]),
    ),
  },
  env: {
    VITE_API_BASE_URL: process.env.VITE_API_BASE_URL ?? '',
    VITE_GOOGLE_CLIENT_ID: process.env.VITE_GOOGLE_CLIENT_ID ?? '',
    VITE_MAIN_SITE_URL: process.env.VITE_MAIN_SITE_URL ?? '',
  },
  async headers() {
    return [
      // Baseline security headers on every response.
      { source: '/:path*', headers: SECURITY_HEADERS },
      // The private guide's files: reachable by link, never indexed.
      { source: '/g/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      // The CA subdomain is a campaign site; the apex domain is the one to index.
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'ca.buildersnode.com' }],
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
      // Old Vite builds registered a service worker at /sw.js. The file now
      // unregisters itself (public/sw.js); it must never be cached, or a
      // returning visitor's browser wouldn't fetch the new one.
      { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' }] },
    ];
  },
};

export default nextConfig;
