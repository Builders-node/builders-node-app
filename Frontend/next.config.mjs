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
