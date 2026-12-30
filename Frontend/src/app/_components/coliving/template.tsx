import { Building2, Sparkles, Waves, Wifi } from 'lucide-react';
import { STATS } from '../landingKit';
import type { Landing } from '@/seo/landings';
import { Img, P, sectionsOf, splitSentence, type Photo } from './kit';
import { Btn, CategoryList, H2, Label, MONO, PAD, PhotoQuote, PriceCard, R, RenewFaq, Rows, Text, Tiles } from './renew';
import { CardHero, ShapedSection, Statement } from './glossy';
import { ScatterStats } from './scatter-stats';

/**
 * The one template for the "coliving for …" pages, in the Renew style:
 * a colour card beside the cover photo, the intro as a big statement, numbers
 * as ruled rows, the first section beside shaped photos, what
 * is in the building, the rest of the copy beside a contents list, tiles,
 * a photo with a quote, pricing and the FAQ. Copy comes from seo/landings.ts.
 */

const WIDE: Photo[] = [P.pool, P.sunset, P.dinner, P.beach, P.talks, P.diving, P.trip];
function pickBySlug<T>(list: T[], slug: string, offset = 0) {
  let h = 0;
  for (const c of slug) h = (h * 31 + c.charCodeAt(0)) % 997;
  return list[(h + offset) % list.length];
}

const NOTES = [
  'Your own furnished studio, coworking, pool, gym and sauna.',
  'Most members stay one to three months of focused work.',
  'About 250 Mbps up too, for calls, uploads and remote work.',
  'Register a business in Próspera through its regulatory sandbox.',
];

export function ColivingTemplate({ page }: { page: Landing }) {
  const sections = sectionsOf(page);
  const [lead, ...rest] = sections;
  const quoteFrom = rest[Math.min(2, rest.length - 1)]?.p?.[0];
  const icon = 'w-7 h-7';
  return (
    <div style={{ backgroundColor: R.bg, color: R.text }}>
      <CardHero
        eyebrow={page.eyebrow}
        title={page.h1}
        intro="Apply in a few minutes. Stays start from one month."
        photo={{ ...P.room, src: page.cover, alt: page.coverAlt }}
        actions={<><Btn>Apply</Btn><Btn variant="line" href="#numbers">Explore</Btn></>}
      />
      <Statement>{page.intro}</Statement>

      <div id="numbers" />
      <ScatterStats statement={<>We build around <span className="underline decoration-1 underline-offset-[6px]">the work</span>, not <span className="underline decoration-1 underline-offset-[6px]">the trip</span>.</>} stats={[{ value: '$999', label: 'Per month' }, { value: '260', label: 'Mbps internet' }, { value: '40', label: 'Min to a company' }]} />

      <div className="pt-20 md:pt-28" />
      <ShapedSection label="Who it is for" section={lead} photos={[pickBySlug(WIDE, page.slug), P.coworking, pickBySlug(WIDE, page.slug, 2)]} />

      <CategoryList
        label="Inside Duna Tower"
        items={[
          { icon: <Building2 className={icon} strokeWidth={1} />, label: 'Your own studio', href: '/pricing' },
          { icon: <Wifi className={icon} strokeWidth={1} />, label: 'Coworking at 260 Mbps', href: '/pricing' },
          { icon: <Waves className={icon} strokeWidth={1} />, label: 'Pool, gym and sauna', href: '/pricing' },
          { icon: <Sparkles className={icon} strokeWidth={1} />, label: 'Help with Próspera E-Residency', href: '/glossary/e-residency' },
        ]}
      />

      {/* The rest of the copy beside a contents list. */}
      <section className={`${PAD} py-20 md:py-28 grid gap-12 lg:grid-cols-12`} style={{ backgroundColor: R.band }}>
        <nav aria-label="On this page" className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <Label>The guide</Label>
            <p className={`mt-4 mb-0 ${H2} !text-2xl md:!text-3xl max-w-[16rem]`}>Everything to know before you come.</p>
            <ol className="mt-10 list-none p-0 m-0">
              {rest.map((s, i) => (
                <li key={s.h} className="border-b" style={{ borderColor: R.line }}>
                  <a href={`#s${i + 1}`} className={`flex items-center gap-3 py-2.5 ${MONO} hover:opacity-70`} style={{ color: i === 0 ? R.text : R.muted }}>
                    <span aria-hidden="true" className="w-1.5 h-1.5 shrink-0" style={{ backgroundColor: i === 0 ? R.text : 'transparent' }} />
                    {s.h}
                  </a>
                </li>
              ))}
            </ol>
            <div className="mt-8"><Btn>Apply now</Btn></div>
          </div>
        </nav>
        <div className="lg:col-span-7 lg:col-start-6 space-y-16">
          {rest.map((s, i) => (
            <section key={s.h} id={`s${i + 1}`} className="scroll-mt-28">
              <Label>{String(i + 1).padStart(2, '0')}</Label>
              <h2 className={`mt-3 mb-5 ${H2} !text-2xl md:!text-[2rem]`}>{s.h}</h2>
              <Text section={s} />
              {s.list ? <Rows items={s.list} /> : null}
              {i === 1 ? <Img photo={pickBySlug([P.coworking, P.talks, P.demo], page.slug)} className="mt-10 w-full aspect-[16/10]" /> : null}
            </section>
          ))}
        </div>
      </section>

      <section className={`${PAD} pt-20 md:pt-28 pb-10`}>
        <Label>Why Builders Node</Label>
        <p className={`mt-4 mb-0 ${H2}`}>Built for people who build.</p>
      </section>
      <Tiles
        tiles={[
          { bg: R.orange, fg: R.white, small: 'Internet', big: '260', title: 'Mbps in the coworking', note: 'Symmetric enough for calls, uploads and remote work.' },
          { bg: R.blue, small: 'Time zone', big: 'UTC−6', title: 'In sync with North America', note: 'Central Standard Time all year, no daylight saving.' },
          { bg: R.brown, fg: R.white, small: 'Company', big: '40 min', title: 'To register in Próspera', note: 'Help with Próspera E-Residency is part of the stay.' },
          { bg: R.sage, small: 'Stay', big: '1 mo+', title: 'Minimum stay', note: 'Come for a month or longer and change dates with the team.' },
        ]}
      />

      {quoteFrom ? <PhotoQuote photo={pickBySlug(WIDE, page.slug, 3)} quote={splitSentence(quoteFrom)[0]} by="Builders Node" /> : null}

      <PriceCard />
      <RenewFaq page={page} />
    </div>
  );
}

