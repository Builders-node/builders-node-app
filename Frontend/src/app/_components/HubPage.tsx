import Link from 'next/link';
import { SiteChrome } from './SiteChrome';
import { JsonLd } from './JsonLd';
import { ApplyBand, Breadcrumbs, LinkGrid } from './LandingPage';
import { colors } from '../blog/_components/format';
import { landingPath, type Landing } from '@/seo/landings';
import type { SiteLink } from '@/seo/links';
import { contentPageData } from '@/seo/site';

type Group = { title: string; pages: Landing[] };

/** Index page for a group of landing pages: cards for each, plus links onward. */
export function HubPage({
  path,
  title,
  h1,
  description,
  groups,
  more,
}: {
  path: string;
  title: string;
  h1: string;
  description: string;
  groups: Group[];
  more: SiteLink[];
}) {
  const all = groups.flatMap((g) => g.pages);
  return (
    <SiteChrome>
      <JsonLd
        data={contentPageData({
          path,
          title,
          description,
          crumbs: [{ name: h1, path }],
          items: all.map((p) => ({ name: p.h1, path: landingPath(p) })),
        })}
      />
      <main>
        <header className="px-6 sm:px-10 md:px-12 pt-10 md:pt-14 pb-6">
          <Breadcrumbs trail={[{ name: h1, path }]} />
          <h1 className="mt-8 text-5xl md:text-7xl font-light tracking-tight leading-[1.02]">{h1}</h1>
          <p className="mt-6 text-lg md:text-xl font-light leading-relaxed max-w-3xl" style={{ color: colors.muted }}>{description}</p>
        </header>

        {groups.map((group) => (
          <section key={group.title} className="px-6 sm:px-10 md:px-12 py-12" aria-label={group.title}>
            <h2 className="text-xs tracking-[0.25em] uppercase font-semibold" style={{ color: colors.muted }}>{group.title}</h2>
            <div className="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {group.pages.map((page) => (
                <Link key={page.slug} href={landingPath(page)} className="group block" style={{ color: colors.text }}>
                  <div className="overflow-hidden rounded-2xl">
                    <img
                      src={page.cover}
                      alt={page.coverAlt}
                      loading="lazy"
                      className="w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      style={{ aspectRatio: '16 / 10' }}
                    />
                  </div>
                  <h3 className="mt-5 text-xl font-light leading-snug tracking-tight group-hover:opacity-80">{page.h1}</h3>
                  <p className="mt-2 text-sm font-light leading-relaxed line-clamp-3" style={{ color: colors.muted }}>{page.description}</p>
                </Link>
              ))}
            </div>
          </section>
        ))}

        <LinkGrid title="More from Builders Node" links={more} />
        <ApplyBand />
      </main>
    </SiteChrome>
  );
}
