import type { MouseEvent } from 'react';
import logo from '@/assets/logo.svg';
import type { PageId } from '../data/dashboard';
import { C } from '@/design/tokens';

type NotFoundProps = {
  setActivePage: (page: PageId) => void;
  currentUserId?: string | null;
};

/**
 * Any path the app doesn't know.
 *
 * It used to render the landing and quietly rewrite the address to '/', which
 * hid broken links from everybody: the visitor never learned the link was
 * wrong, and a crawler indexed one homepage under every typo. App.tsx keeps
 * the URL as typed and marks the view noindex while it is up; this only has to
 * say so and offer a way back.
 *
 * The links are real anchors so they can be opened in a new tab, intercepted
 * for an in-app navigation otherwise.
 */
export function NotFound({ setActivePage, currentUserId }: NotFoundProps) {
  const home: PageId = currentUserId ? 'profile' : 'landing';
  const go = (event: MouseEvent<HTMLAnchorElement>, page: PageId) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    setActivePage(page);
  };

  return (
    <div
      className="landing-root"
      style={{ minHeight: '100vh', backgroundColor: C.band, color: C.text }}
    >
      <header className="border-b" style={{ borderColor: 'hsl(0 0% 88%)' }}>
        <div className="flex items-center px-8 md:px-12" style={{ height: 68 }}>
          <a href={currentUserId ? '/account' : '/'} onClick={(e) => go(e, home)} aria-label="Builders Node home">
            <img src={logo} alt="Builders Node" className="h-6 w-auto" />
          </a>
        </div>
      </header>

      <main className="px-8 md:px-12 pb-28 pt-16 sm:pt-24">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-xs tracking-normal mb-5" style={{ color: C.muted }}>
            404
          </p>
          <h1 className="text-4xl sm:text-5xl font-normal tracking-[-0.025em] leading-[1.05]">Page not found</h1>
          <p className="mt-6 text-base md:text-lg leading-relaxed" style={{ color: C.muted }}>
            The link may be mistyped, or the page has moved.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <a
              href={currentUserId ? '/account' : '/'}
              onClick={(e) => go(e, home)}
              className="inline-flex items-center h-12 px-7 text-xs tracking-normal font-normal rounded-md no-underline"
              style={{ backgroundColor: C.text, color: C.band }}
            >
              {currentUserId ? 'Go to your account' : 'Go to the homepage'}
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
