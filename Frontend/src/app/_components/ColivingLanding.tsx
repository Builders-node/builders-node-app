import Link from 'next/link';
import { SiteChrome } from './SiteChrome';
import { JsonLd } from './JsonLd';
import { LinkGrid, crumbsFor, relatedFor } from './LandingPage';
import { DARK_PANEL, H2, Marker, PILL, PhotoHero, StatsStrip } from './landingKit';
import { colors } from '../blog/_components/format';
import { INCLUDED, landingPath, type Landing, type Section } from '@/seo/landings';
import { contentPageData } from '@/seo/site';
import pool from '@/assets/life/pool.webp';
import dinner from '@/assets/life/community-dinner.webp';
import diving from '@/assets/life/diving.webp';
import trip from '@/assets/life/weekend-trip.webp';
import beach from '@/assets/life/beach-club.webp';
import gym from '@/assets/gallery-3.jpg';

/**
 * The "coliving for …" and "coliving from …" pages as landing pages rather
 * than articles: photo hero, numbers, the page's own sections as alternating
 * rows, what's included on a dark panel, a photo pair, and the FAQ.
 * Copy comes unchanged from seo/landings.ts.
 */

const PHOTOS: { src: string; alt: string }[] = [
  { src: dinner, alt: 'A community dinner at Builders Node' },
  { src: pool, alt: 'The pool at Duna Tower' },
  { src: diving, alt: 'Diving on the reef off Roatán' },
  { src: trip, alt: 'A weekend trip around Roatán' },
  { src: beach, alt: 'An afternoon at the beach club' },
  { src: gym, alt: 'The gym in Duna Tower' },
];

function photosFor(slug: string) {
  let h = 0;
  for (const c of slug) h = (h * 31 + c.charCodeAt(0)) % 997;
  return [PHOTOS[h % PHOTOS.length], PHOTOS[(h + 2) % PHOTOS.length]];
}

const body = 'text-base md:text-lg font-light leading-relaxed';

function SectionRow({ section, n }: { section: Section; n: number }) {
  const num = String(n).padStart(2, '0');
  return (
    <section className="px-8 md:px-12 py-16 md:py-24 grid gap-10 lg:grid-cols-12 border-t" style={{ borderColor: colors.border }}>
      <div className="lg:col-span-5">
        <span className="text-xs tracking-[0.25em] font-semibold" style={{ color: colors.accent }}>/{num}</span>
        <h2 className="mt-5 text-3xl md:text-5xl font-light tracking-tight leading-[1.1]">{section.h}</h2>
      </div>
      <div className="lg:col-span-7">
        {section.p?.map((para) => (
          <p key={para.slice(0, 40)} className={`${body} mt-0 mb-5`} style={{ color: colors.muted }}>{para}</p>
        ))}
        {section.list ? (
          <ul className="mt-2 grid gap-4 sm:grid-cols-2 list-none p-0">
            {section.list.map((item) => (
              <li key={item} className="rounded-2xl border p-6 text-base font-light leading-relaxed bg-white/40" style={{ borderColor: colors.border }}>
                <span aria-hidden="true" className="block mb-3 h-1.5 w-6 rounded-full" style={{ backgroundColor: colors.accent }} />
                {item}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}

export function ColivingLanding({ page }: { page: Landing }) {
  const crumbs = crumbsFor(page);
  const related = relatedFor(page);
  const sections = page.sections.filter((s) => s.list !== INCLUDED);
  const [photoA, photoB] = photosFor(page.slug);
  const split = Math.min(2, sections.length);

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
        })}
      />
      <main>
        <PhotoHero
          image={page.cover}
          alt={page.coverAlt}
          eyebrow={page.eyebrow}
          title={page.h1}
          intro={page.intro}
          secondary={{ label: 'All coliving guides', href: '/coliving' }}
        />
        <StatsStrip />

        <div className="mt-16 md:mt-24">
          {sections.slice(0, split).map((s, i) => (
            <SectionRow key={s.h} section={s} n={i + 1} />
          ))}
        </div>

        {/* Photo pair. */}
        <section aria-hidden="true" className="px-8 md:px-12 py-8 grid grid-cols-2 gap-4">
          <img src={photoA.src} alt="" loading="lazy" className="w-full h-[240px] md:h-[460px] object-cover rounded-2xl" />
          <img src={photoB.src} alt="" loading="lazy" className="w-full h-[240px] md:h-[460px] object-cover rounded-2xl md:mt-16" />
        </section>

        {sections.length > split ? (
          <div className="mt-8">
            {sections.slice(split).map((s, i) => (
              <SectionRow key={s.h} section={s} n={split + i + 1} />
            ))}
          </div>
        ) : null}

        {/* What every stay includes. */}
        <section className="px-4 md:px-6 py-16 md:py-24" aria-labelledby="included">
          <div className="rounded-3xl px-8 md:px-12 py-20 md:py-28 text-white" style={{ backgroundColor: DARK_PANEL }}>
            <Marker n={String(sections.length + 1).padStart(2, '0')} label="Every stay includes" light />
            <div className="mt-6 flex flex-wrap items-end justify-between gap-8">
              <h2 id="included" className={`${H2} max-w-3xl`}>Everything for $999 a month</h2>
              <Link
                href="/apply"
                className={`${PILL} text-white`}
                style={{ backgroundColor: colors.accent, boxShadow: '0 10px 28px rgba(234, 84, 4, 0.5)' }}
              >
                Apply
              </Link>
            </div>
            <ol className="mt-16 grid gap-px sm:grid-cols-2 lg:grid-cols-3 list-none p-0 rounded-2xl overflow-hidden" style={{ backgroundColor: 'hsl(0 0% 100% / 0.1)' }}>
              {INCLUDED.map((item, i) => (
                <li key={item} className="p-8" style={{ backgroundColor: DARK_PANEL }}>
                  <span className="text-xs tracking-[0.25em] font-semibold" style={{ color: colors.accent }}>0{i + 1}</span>
                  <p className="mt-5 mb-0 text-lg md:text-xl font-light leading-snug">{item}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* FAQ. */}
        <section className="px-8 md:px-12 pb-24 md:pb-32 grid gap-10 lg:grid-cols-12" aria-labelledby="faq">
          <div className="lg:col-span-5">
            <Marker n={String(sections.length + 2).padStart(2, '0')} label="FAQ" />
            <h2 id="faq" className={`mt-6 ${H2}`}>Questions</h2>
            <Link href="/faq" className="mt-6 inline-block text-sm font-medium underline underline-offset-4" style={{ color: colors.accentDark }}>
              All questions →
            </Link>
          </div>
          <div className="lg:col-span-7 border-t" style={{ borderColor: colors.border }}>
            {page.faq.map((item) => (
              <details key={item.q} className="group border-b py-6" style={{ borderColor: colors.border }}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg md:text-xl font-light">
                  {item.q}
                  <span aria-hidden="true" className="text-2xl transition-transform group-open:rotate-45" style={{ color: colors.accent }}>+</span>
                </summary>
                <p className={`${body} mt-4 mb-0`} style={{ color: colors.muted }}>{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <LinkGrid title="Keep exploring" links={related} />
      </main>
    </SiteChrome>
  );
}
