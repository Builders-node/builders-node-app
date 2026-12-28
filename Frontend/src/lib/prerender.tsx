import { useLayoutEffect } from 'react';

/**
 * The public pages ship with their markup already in the HTML, in
 * `#bn-prerender` beside `#root` (see scripts/prerender.mjs) — that is what
 * search engines and link previews read. It stays on screen while the bundle
 * loads, and goes the moment React has drawn the real page in `#root`.
 *
 * Not hydrated: the app decides what to render from things the build can't
 * know (a stored session, the host, the API), so React renders fresh and this
 * copy simply steps aside.
 */
export function removePrerender() {
  document.getElementById('bn-prerender')?.remove();
}

/**
 * Rendered next to the page inside its Suspense boundary, so it commits in the
 * same frame as the page itself — never earlier, while the fallback is up.
 * Layout effect: the swap happens before the browser paints.
 */
export function PrerenderHandoff() {
  useLayoutEffect(removePrerender, []);
  return null;
}
