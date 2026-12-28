/**
 * Post-build: turn the SPA's one index.html into real pages for search engines.
 *
 * Runs after `vite build` (client) and `vite build --ssr src/entry-prerender.tsx`
 * (server bundle in .prerender/). Writes into dist/:
 *
 *   index.html, apply.html, affiliate.html
 *       Each public page with its own head (title, description, canonical,
 *       Open Graph, JSON-LD) and its real markup in #bn-prerender — the copy,
 *       headings and links a crawler that doesn't run JavaScript would
 *       otherwise never see. The app removes that markup the moment React has
 *       drawn the same page (see src/lib/prerender.ts).
 *   app.html
 *       The plain app shell, noindex, for every other path (member area,
 *       admin, auth screens, unknown URLs). vercel.json and nginx.conf route
 *       to it; the service worker falls back to it.
 *   sitemap.xml, llms.txt
 *       Generated from the same metadata, so they can't drift from the pages.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const ssrDir = path.join(root, '.prerender');

const entryFile = fs
  .readdirSync(path.join(ssrDir, 'assets'))
  .find((file) => file.startsWith('entry-prerender') && file.endsWith('.js'));
if (!entryFile) throw new Error('prerender: no SSR bundle in .prerender/assets — did the --ssr build run?');
const ssr = await import(pathToFileURL(path.join(ssrDir, 'assets', entryFile)).href);

const shell = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const SEO_BLOCK = /[ \t]*<!--seo:start-->[\s\S]*?<!--seo:end-->/;
if (!SEO_BLOCK.test(shell)) throw new Error('prerender: index.html lost its <!--seo:start--> / <!--seo:end--> markers');

/** The no-JS notice in index.html — replaced by the real page where there is one. */
const NOSCRIPT_FALLBACK = /[ \t]*<!-- No-JS \/ crawler fallback[\s\S]*?<\/noscript>\n?/;

const withHead = (html, head) => html.replace(SEO_BLOCK, `    <!--seo:start-->\n${head}\n    <!--seo:end-->`);

// --- The app shell -----------------------------------------------------------
fs.writeFileSync(path.join(dist, 'app.html'), withHead(shell, ssr.headBlock({ route: 'landing', noindex: true })));

// --- Public pages ------------------------------------------------------------
const assetExists = (href) => fs.existsSync(path.join(dist, href.replace(/^\//, '')));

for (const route of ssr.PUBLIC_ROUTES) {
  const meta = ssr.ROUTES[route];
  let markup = ssr.render(route);

  // React hoists image preloads to the front of the markup; they belong in
  // <head>. Kept only if the client build has the same file — the two builds
  // hash identically, and this proves it rather than assuming it.
  const preloads = [];
  markup = markup.replace(/^(?:<link [^>]*>)+/, (links) => {
    for (const link of links.match(/<link [^>]*>/g) ?? []) {
      const href = link.match(/href="([^"]+)"/)?.[1];
      if (href && assetExists(href)) preloads.push(`    ${link}`);
    }
    return '';
  });
  const missing = [...markup.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1]).filter((h) => !assetExists(h));
  if (missing.length) throw new Error(`prerender: ${route} references assets the client build doesn't have: ${missing.join(', ')}`);

  let html = withHead(shell, ssr.headBlock({ route, jsonLd: ssr.jsonLd(route) }));
  if (preloads.length) html = html.replace('    <!--seo:end-->', `    <!--seo:end-->\n${preloads.join('\n')}`);
  html = html.replace(NOSCRIPT_FALLBACK, '');
  // Steps aside before first paint where the app won't show this page: on the
  // CA host (same build, its own landing) and, on the homepage, for a stored
  // session — a signed-in member is sent to their account instead.
  const sessionCheck = route === 'landing' ? "||localStorage.getItem('terminus_user_id')" : '';
  const guard = `<script>try{if(location.hostname.indexOf('ca.')===0||/[?&]site=ca(&|$)/.test(location.search)${sessionCheck})document.getElementById('bn-prerender').remove()}catch(e){}</script>`;
  html = html.replace('<div id="root"></div>', `<div id="bn-prerender" data-route="${route}">${markup}</div>\n    ${guard}\n    <div id="root"></div>`);
  fs.writeFileSync(path.join(dist, meta.file), html);
  console.log(`prerender: ${meta.path.padEnd(11)} → dist/${meta.file} (${Math.round(markup.length / 1024)} kB of markup)`);
}

// --- sitemap.xml -------------------------------------------------------------
const today = new Date().toISOString().slice(0, 10);
const urls = ssr.PUBLIC_ROUTES.map((route) => {
  const meta = ssr.ROUTES[route];
  const loc = ssr.SITE_ORIGIN + meta.path;
  const image =
    route === 'landing'
      ? `\n    <image:image>\n      <image:loc>${ssr.OG_IMAGE}</image:loc>\n    </image:image>`
      : '';
  return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${meta.sitemapChangefreq}</changefreq>\n    <priority>${meta.sitemapPriority}</priority>${image}\n  </url>`;
});
for (const legal of ['privacy.html', 'terms.html']) {
  urls.push(`  <url>\n    <loc>${ssr.SITE_ORIGIN}/${legal}</loc>\n    <changefreq>yearly</changefreq>\n    <priority>0.2</priority>\n  </url>`);
}
fs.writeFileSync(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join('\n')}\n</urlset>\n`,
);

// --- llms.txt (https://llmstxt.org) ------------------------------------------
const landing = ssr.ROUTES.landing;
const llms = [
  `# ${ssr.SITE_NAME}`,
  '',
  `> ${landing.description}`,
  '',
  '## Pages',
  '',
  ...ssr.PUBLIC_ROUTES.map((route) => {
    const meta = ssr.ROUTES[route];
    return `- [${meta.title}](${ssr.SITE_ORIGIN}${meta.path}): ${meta.description}`;
  }),
  '',
  '## FAQ',
  '',
  ...ssr.MAIN_FAQ.flatMap((item) => [`### ${item.q}`, '', item.a, '']),
  '## Contact',
  '',
  '- Email: hello@buildersnode.com',
  '- Instagram: https://instagram.com/buildersnode',
  '- Telegram: https://t.me/buildersnodecom',
  '',
].join('\n');
fs.writeFileSync(path.join(dist, 'llms.txt'), llms);

// --- Service worker precache --------------------------------------------------
// The SW manifest was written by vite-plugin-pwa during the client build,
// before any of the pages above existed or index.html changed. Bring it up to
// date: every HTML file this step wrote, at its real content hash — a stale
// revision would keep serving last deploy's page from the cache.
const swPath = path.join(dist, 'sw.js');
if (fs.existsSync(swPath)) {
  let sw = fs.readFileSync(swPath, 'utf8');
  const written = ['app.html', ...ssr.PUBLIC_ROUTES.map((route) => ssr.ROUTES[route].file)];
  for (const file of written) {
    const revision = crypto.createHash('md5').update(fs.readFileSync(path.join(dist, file))).digest('hex');
    const entry = `{url:"${file}",revision:"${revision}"}`;
    const existing = new RegExp(`\\{url:"${file.replace('.', '\\.')}",revision:"[0-9a-f]+"\\}`);
    if (existing.test(sw)) sw = sw.replace(existing, entry);
    else if (sw.includes('precacheAndRoute([')) sw = sw.replace('precacheAndRoute([', `precacheAndRoute([${entry},`);
    else throw new Error('prerender: sw.js has no precache manifest to update');
  }
  fs.writeFileSync(swPath, sw);
}

fs.rmSync(ssrDir, { recursive: true, force: true });
console.log('prerender: app.html, sitemap.xml, llms.txt written');
