import Link from 'next/link';
import { SiteChrome } from './SiteChrome';
import { JsonLd } from './JsonLd';
import { LinkGrid, crumbsFor, relatedFor } from './LandingPage';
import { CompanySections } from './CompanySections';
import { H2, Marker, PhotoHero, Statement, StatsStrip } from './landingKit';
import { colors } from '../blog/_components/format';
import { INCLUDED, landingPath, type Landing, type Section } from '@/seo/landings';
import { contentPageData } from '@/seo/site';
import pool from '@/assets/life/pool.webp';
import dinner from '@/assets/life/community-dinner.webp';
import diving from '@/assets/life/diving.webp';
import trip from '@/assets/life/weekend-trip.webp';
import beach from '@/assets/life/beach-club.webp';
import gym from '@/assets/gallery-3.jpg';
import coworking from '@/assets/adv-coworking.jpg';
import room from '@/assets/adv-room.jpg';

/**
 * The "coliving for …" and "coliving from …" pages as landing pages rather
 * than articles: photo hero, numbers, the page's own sections as alternating
 * centred sections each with a photo, the homepage pricing card, and the FAQ.
 * Copy comes unchanged from seo/landings.ts.
 */

const PHOTOS: { src: string; alt: string }[] = [
  { src: dinner, alt: 'A community dinner at Builders Node' },
  { src: pool, alt: 'The pool at Duna Tower' },
  { src: diving, alt: 'Diving on the reef off Roatán' },
  { src: trip, alt: 'A weekend trip around Roatán' },
  { src: beach, alt: 'An afternoon at the beach club' },
  { src: gym, alt: 'The gym in Duna Tower' },
  { src: coworking, alt: 'The coworking space in Duna Tower' },
  { src: room, alt: 'A studio with a sea view in Duna Tower' },
];

/** A photo for each section, starting from a point picked by the slug, so
 *  neighbouring pages don't open on the same pictures. */
function photosFor(slug: string, count: number) {
  let h = 0;
  for (const c of slug) h = (h * 31 + c.charCodeAt(0)) % 997;
  return Array.from({ length: count }, (_, i) => PHOTOS[(h + i) % PHOTOS.length]);
}

const body = 'text-base md:text-lg font-light leading-relaxed';

/** One section, centred: heading, text, then a wide photo under it. */
function SectionRow({ section, photo }: { section: Section; photo?: { src: string; alt: string } }) {
  return (
    <section className="px-8 md:px-12 py-16 md:py-24 text-center">
      <h2 className="mx-auto mt-0 max-w-3xl text-3xl md:text-5xl font-light tracking-tight leading-[1.1] [text-wrap:balance]">{section.h}</h2>
      <div className="mx-auto mt-8 max-w-2xl">
        {section.p?.map((para) => (
          <p key={para.slice(0, 40)} className={`${body} mt-0 mb-5`} style={{ color: colors.muted }}>{para}</p>
        ))}
      </div>
      {section.list ? (
        <ul className="mx-auto mt-6 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-3 list-none p-0 text-left">
          {section.list.map((item) => (
            <li key={item} className="rounded-2xl p-6 text-base font-light leading-relaxed" style={{ backgroundColor: 'hsl(0 0% 100% / 0.35)' }}>
              <span aria-hidden="true" className="block mb-3 h-1.5 w-1.5 rounded-full" style={{ backgroundColor: colors.accent }} />
              {item}
            </li>
          ))}
        </ul>
      ) : null}
      {photo ? (
        <img
          src={photo.src}
          alt={photo.alt}
          loading="lazy"
          decoding="async"
          className="mt-12 md:mt-16 w-full h-[260px] sm:h-[380px] md:h-[520px] object-cover rounded-3xl"
        />
      ) : null}
    </section>
  );
}

export function ColivingLanding({ page }: { page: Landing }) {
  const crumbs = crumbsFor(page);
  const related = relatedFor(page);
  const all = page.sections.filter((s) => s.list !== INCLUDED);
  // The first section becomes the big statement: its heading as the
  // bracketed label, its first paragraph large, the rest as the note. A list,
  // if it has one, stays as a normal row.
  const first = all[0];
  const lead = first?.p?.[0];
  const note = first?.p?.slice(1).join(' ') || undefined;
  const sections = lead ? (first.list ? [{ h: first.h, list: first.list }, ...all.slice(1)] : all.slice(1)) : all;
  // A photo under every other section, so longer pages don't repeat the pool.
  const photos = photosFor(page.slug, Math.ceil(sections.length / 2));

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

        {lead ? <Statement label={first.h} text={lead} note={note} /> : null}

        {sections.map((s, i) => (
          <SectionRow key={s.h} section={s} photo={i % 2 === 0 ? photos[i / 2] : undefined} />
        ))}

        {/* What every stay includes: the homepage's own pricing card. */}
        <section className="px-8 md:px-12 pt-16 md:pt-24 text-center" aria-labelledby="included">
          <Marker label="Every stay includes" />
          <h2 id="included" className={`mx-auto mt-6 ${H2} max-w-3xl`}>Everything for $999 a month</h2>
        </section>
        <div className="-mt-12 md:-mt-16">
          <CompanySections sections={['pricing']} />
        </div>

        {/* FAQ. */}
        <section className="px-8 md:px-12 pb-24 md:pb-32 grid gap-10 lg:grid-cols-12" aria-labelledby="faq">
          <div className="lg:col-span-5">
            <Marker label="FAQ" />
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
