import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteChrome } from './SiteChrome';
import { ColivingLanding } from './ColivingLanding';
import { JsonLd } from './JsonLd';
import { colors } from '../blog/_components/format';
import { KIND_META, landingPath, type Landing } from '@/seo/landings';
import { GUIDE_LINKS, HUBS, type SiteLink } from '@/seo/links';
import { contentPageData, contentPageMetadata } from '@/seo/site';

const gradient = 'linear-gradient(135deg, hsl(16 90% 38%), hsl(25 100% 50%))';

export function landingMetadata(page: Landing): Metadata {
  return contentPageMetadata({ path: landingPath(page), title: page.title, description: page.description, image: page.cover });
}

export function crumbsFor(page: Landing) {
  const meta = KIND_META[page.kind];
  return [
    { name: meta.hubLabel, path: meta.hub },
    { name: page.h1.replace(/\?$/, ''), path: landingPath(page) },
  ];
}

/** Related links: the page's own picks, then the rest of its group, then guides. */
export function relatedFor(page: Landing): SiteLink[] {
  const self = landingPath(page);
  const seen = new Set([self]);
  const out: SiteLink[] = [];
  for (const link of [...(page.related ?? []), ...KIND_META[page.kind].group, ...GUIDE_LINKS]) {
    if (seen.has(link.href)) continue;
    seen.add(link.href);
    out.push(link);
  }
  return out.slice(0, 9);
}

export function Breadcrumbs({ trail }: { trail: { name: string; path: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-xs tracking-[0.15em] uppercase" style={{ color: colors.muted }}>
      <ol className="flex flex-wrap items-center gap-2 list-none p-0 m-0">
        <li><Link href="/" style={{ color: 'inherit' }}>Home</Link></li>
        {trail.map((crumb, i) => (
          <li key={crumb.path} className="flex items-center gap-2">
            <span aria-hidden="true">/</span>
            {i === trail.length - 1 ? (
              <span style={{ color: colors.accentDark }} aria-current="page">{crumb.name}</span>
            ) : (
              <Link href={crumb.path} style={{ color: 'inherit' }}>{crumb.name}</Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function LinkGrid({ title, links }: { title: string; links: SiteLink[] }) {
  return (
    <section className="px-8 md:px-12 py-14 border-t" style={{ borderColor: colors.border }} aria-label={title}>
      <h2 className="text-3xl md:text-4xl font-light tracking-tight">{title}</h2>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 list-none p-0">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="flex items-center justify-between gap-4 rounded-xl border px-5 py-4 text-sm font-medium transition-colors hover:bg-white"
              style={{ borderColor: colors.border, color: colors.text }}
            >
              {link.label}
              <span aria-hidden="true" style={{ color: colors.accent }}>→</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function LandingPage({ page }: { page: Landing }) {
  if (page.kind === 'audience' || page.kind === 'country') return <ColivingLanding page={page} />;
  const crumbs = crumbsFor(page);
  const related = relatedFor(page);
  const hub = HUBS[page.kind];

  return (
    <SiteChrome>
      <JsonLd
        data={contentPageData({
          path: landingPath(page),
          title: page.title,
          description: page.description,
          image: page.cover,
          crumbs,
          faq: page.faq,
          term: page.kind === 'glossary' ? page.h1.replace(/^What (is|are) (a |an )?/i, '').replace(/\?$/, '') : undefined,
        })}
      />
      <main>
        <article>
          <header className="px-8 md:px-12 pt-10 md:pt-14">
            <Breadcrumbs trail={crumbs} />
            <div className="max-w-4xl">
              <p className="mt-8 text-xs tracking-[0.25em] uppercase font-semibold" style={{ color: colors.accentDark }}>{page.eyebrow}</p>
              <h1 className="mt-4 text-4xl sm:text-5xl md:text-6xl font-light tracking-tight leading-[1.05]">{page.h1}</h1>
              <p className="mt-6 text-lg md:text-xl font-light leading-relaxed max-w-3xl" style={{ color: colors.muted }}>{page.intro}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/apply"
                  className="rounded-full px-7 py-3.5 text-xs tracking-[0.25em] uppercase font-semibold text-white transition-transform hover:scale-105"
                  style={{ backgroundColor: '#EA5404', boxShadow: '0 10px 28px rgba(234, 84, 4, 0.35)' }}
                >
                  Apply
                </Link>
                <Link
                  href={hub.href}
                  className="rounded-full px-7 py-3.5 text-xs tracking-[0.25em] uppercase font-semibold border transition-colors hover:bg-white"
                  style={{ borderColor: colors.border, color: colors.text }}
                >
                  {hub.label}
                </Link>
              </div>
            </div>
            <img
              src={page.cover}
              alt={page.coverAlt}
              className="mt-10 md:mt-14 w-full rounded-2xl object-cover"
              style={{ aspectRatio: '21 / 9' }}
              fetchPriority="high"
            />
          </header>

          <div className="px-8 md:px-12 mt-12 md:mt-16 grid gap-12 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-20">
            <div className="min-w-0 max-w-3xl">
              {page.table ? (
                <div tabIndex={0} role="region" aria-label="Comparison table" className="mb-14 overflow-x-auto rounded-2xl border" style={{ borderColor: colors.border }}>
                  <table className="w-full min-w-[600px] text-left text-sm">
                    <thead style={{ backgroundColor: colors.card }}>
                      <tr>
                        <th className="p-4 font-medium" scope="col"><span className="sr-only">Compared on</span></th>
                        <th className="p-4 font-medium" scope="col">Roatán</th>
                        <th className="p-4 font-medium" scope="col">{page.otherName}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {page.table.map((row) => (
                        <tr key={row.label} className="border-t" style={{ borderColor: colors.border }}>
                          <th scope="row" className="p-4 font-medium align-top whitespace-nowrap">{row.label}</th>
                          <td className="p-4 align-top" style={{ color: colors.muted }}>{row.roatan}</td>
                          <td className="p-4 align-top" style={{ color: colors.muted }}>{row.other}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}

              {page.sections.map((section) => (
                <section key={section.h} className="mb-12">
                  <h2 className="text-3xl md:text-4xl font-light tracking-tight">{section.h}</h2>
                  {section.p?.map((para) => (
                    <p key={para.slice(0, 40)} className="mt-4 text-lg font-light leading-relaxed" style={{ color: 'hsl(0 0% 22%)' }}>{para}</p>
                  ))}
                  {section.list ? (
                    <ul className="mt-5 space-y-3 list-none p-0">
                      {section.list.map((item) => (
                        <li key={item} className="flex gap-3 text-lg font-light leading-relaxed" style={{ color: 'hsl(0 0% 22%)' }}>
                          <span aria-hidden="true" className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: colors.accent }} />
                          {item}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </section>
              ))}

              <section className="mt-16" aria-labelledby="faq">
                <h2 id="faq" className="text-3xl md:text-4xl font-light tracking-tight">Questions</h2>
                <div className="mt-6 divide-y border-y" style={{ borderColor: colors.border }}>
                  {page.faq.map((item) => (
                    <details key={item.q} className="group py-5" style={{ borderColor: colors.border }}>
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-light">
                        {item.q}
                        <span aria-hidden="true" className="text-2xl transition-transform group-open:rotate-45" style={{ color: colors.accent }}>+</span>
                      </summary>
                      <p className="mt-3 font-light leading-relaxed" style={{ color: colors.muted }}>{item.a}</p>
                    </details>
                  ))}
                </div>
              </section>
            </div>

            <aside className="hidden lg:block">
              <div className="sticky space-y-8" style={{ top: 100 }}>
                <div className="rounded-2xl p-6" style={{ background: gradient, color: '#fff' }}>
                  <p className="text-lg font-light leading-snug">Coliving in Próspera for $999/month</p>
                  <p className="mt-2 text-sm font-light opacity-90">Your own apartment, coworking, pool and gym. Stays of 1+ month.</p>
                  <Link
                    href="/apply"
                    className="mt-5 inline-block rounded-full px-5 py-2.5 text-[11px] tracking-[0.25em] uppercase font-semibold transition-transform hover:scale-105"
                    style={{ backgroundColor: 'hsl(0 0% 10%)', color: '#fff' }}
                  >
                    Apply
                  </Link>
                </div>
                <nav aria-label="Related pages">
                  <p className="text-xs tracking-[0.25em] uppercase font-semibold" style={{ color: colors.muted }}>Related</p>
                  <ul className="mt-4 space-y-3 list-none p-0 text-sm">
                    {related.slice(0, 6).map((link) => (
                      <li key={link.href}>
                        <Link href={link.href} className="hover:opacity-70" style={{ color: colors.text }}>{link.label}</Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              </div>
            </aside>
          </div>
        </article>

        <LinkGrid title="Keep exploring" links={related} />
      </main>
    </SiteChrome>
  );
}
