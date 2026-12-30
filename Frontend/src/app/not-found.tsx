import type { Metadata } from 'next';
import { SiteChrome } from './_components/SiteChrome';
import { LinkGrid } from './_components/LandingPage';
import { colors } from './blog/_components/format';
import { AUDIENCE_LINKS, GUIDE_LINKS } from '@/seo/links';
import { Button } from '@/design/ui';

export const metadata: Metadata = {
  title: 'Page not found — Builders Node',
  robots: { index: false, follow: true },
};

/** Every unknown URL: a real 404 status, with the site's menu and a way on. */
export default function NotFound() {
  return (
    <SiteChrome>
      <main>
        <section className="px-8 md:px-12 pt-16 md:pt-24 pb-12">
          <p className="text-xs tracking-normal font-normal" style={{ color: colors.accentDark }}>404</p>
          <h1 className="mt-4 text-4xl sm:text-5xl md:text-6xl font-normal tracking-[-0.025em] leading-[1.05]">Page not found</h1>
          <p className="mt-6 text-lg md:text-xl font-light leading-relaxed max-w-2xl" style={{ color: colors.muted }}>
            The link may be old or mistyped. Try one of these instead.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/" size="lg">Go to the homepage</Button>
            <Button href="/blog" size="lg" variant="secondary">Read the blog</Button>
          </div>
        </section>
        <LinkGrid title="Popular pages" links={[{ label: 'Pricing', href: '/pricing' }, { label: 'About', href: '/about' }, { label: 'Apply', href: '/apply' }, ...GUIDE_LINKS, ...AUDIENCE_LINKS.slice(0, 3)]} />
      </main>
    </SiteChrome>
  );
}
