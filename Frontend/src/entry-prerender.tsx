/**
 * Build-time entry for prerendering the public pages (see
 * scripts/prerender.mjs). Never shipped to the browser.
 *
 * Renders each page's own component — the same tree a guest sees after the
 * bundle loads — so the static HTML carries the real copy, headings and links.
 */
import { renderToString } from 'react-dom/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Landing } from './pages/Landing';
import { Apply } from './pages/Apply';
import { Affiliate } from './pages/Affiliate';
import { MAIN_FAQ } from './components/MainFaq';
import { ROUTES, structuredData, type PublicRoute } from './seo/site';

export { ROUTES, SITE_ORIGIN, SITE_NAME, OG_IMAGE, OG_IMAGE_ALT, KEYWORDS } from './seo/site';
export { MAIN_FAQ } from './components/MainFaq';

const noop = () => undefined;

export function render(route: PublicRoute): string {
  // A fresh client per page: nothing fetched, so every query renders its
  // loading/fallback state — what a visitor sees before the API answers.
  const queryClient = new QueryClient({ defaultOptions: { queries: { enabled: false, retry: false } } });
  const page =
    route === 'landing' ? (
      <Landing setActivePage={noop} currentUserId={null} />
    ) : route === 'apply' ? (
      <Apply
        currentUserId={null}
        currentUserRole={null}
        setActivePage={noop}
        setCurrentUserId={noop}
        setCurrentUserRole={noop}
      />
    ) : (
      <Affiliate setActivePage={noop} currentUserId={null} />
    );
  return renderToString(<QueryClientProvider client={queryClient}>{page}</QueryClientProvider>);
}

export function jsonLd(route: PublicRoute): object {
  return structuredData(route, { faq: route === 'landing' ? MAIN_FAQ : undefined });
}

export const PUBLIC_ROUTES = Object.keys(ROUTES) as PublicRoute[];
export { headBlock } from './seo/head';
