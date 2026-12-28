/**
 * The <head> block the prerender step writes between index.html's
 * `<!--seo:start-->` / `<!--seo:end-->` markers. Build-time only.
 */
import { KEYWORDS, OG_IMAGE, OG_IMAGE_ALT, ROUTES, SITE_NAME, SITE_ORIGIN, type PublicRoute } from './site';

const esc = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Regions the English site is written for. All point at the same URL. */
const HREFLANGS = ['en', 'en-US', 'en-CA', 'en-GB', 'en-AU', 'x-default'];

export type HeadOptions = {
  route: PublicRoute;
  /** The app shell for every non-public path: noindex, homepage canonical. */
  noindex?: boolean;
  jsonLd?: object;
};

export function headBlock({ route, noindex = false, jsonLd }: HeadOptions): string {
  const meta = ROUTES[route];
  const url = SITE_ORIGIN + meta.path;
  const robots = noindex
    ? 'noindex, follow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  const lines = [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
    `<meta name="keywords" content="${esc(KEYWORDS)}" />`,
    `<meta name="robots" content="${robots}" />`,
    `<link rel="canonical" href="${url}" />`,
    ...(noindex ? [] : HREFLANGS.map((lang) => `<link rel="alternate" hreflang="${lang}" href="${url}" />`)),
    `<meta name="author" content="${SITE_NAME}" />`,
    // Location, for local and regional search.
    `<meta name="geo.region" content="HN-IB" />`,
    `<meta name="geo.placename" content="Próspera, Roatán, Honduras" />`,
    // Open Graph (Facebook, LinkedIn, WhatsApp, Telegram, iMessage…)
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${OG_IMAGE}" />`,
    `<meta property="og:image:secure_url" content="${OG_IMAGE}" />`,
    `<meta property="og:image:type" content="image/jpeg" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(OG_IMAGE_ALT)}" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta property="og:locale:alternate" content="en_CA" />`,
    `<meta property="og:locale:alternate" content="en_GB" />`,
    // X / Twitter
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    `<meta name="twitter:image" content="${OG_IMAGE}" />`,
    `<meta name="twitter:image:alt" content="${esc(OG_IMAGE_ALT)}" />`,
  ];
  if (jsonLd) {
    // `<` escaped so no string inside can close the script element.
    lines.push(`<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`);
  }
  return lines.map((line) => `    ${line}`).join('\n');
}
