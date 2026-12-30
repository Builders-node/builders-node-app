import { Plane, PlaneLanding } from 'lucide-react';
import { STATS } from '../landingKit';
import type { Landing, Section } from '@/seo/landings';
import { Img, P, sectionsOf, type Photo } from './kit';
import { ShapedSection } from './glossy';
import { Btn, H2, Label, MONO, PAD, PriceCard, R, RenewFaq, Rows, Text, Tiles } from './renew';

/**
 * The one template for the "coliving from …" pages, in the Renew style:
 * the cover photo as the hero with a boarding pass on it, the flights on a
 * departures board, the rest of the copy with photos between, tiles,
 * pricing and the FAQ. Copy comes unchanged from seo/landings.ts.
 */

const ORIGIN: Record<string, { code: string; name: string }> = {
  'united-states': { code: 'USA', name: 'United States' },
  canada: { code: 'CAN', name: 'Canada' },
  'united-kingdom': { code: 'GBR', name: 'United Kingdom' },
  europe: { code: 'EUR', name: 'Europe' },
};

/** Photos between the sections, in order. */
const BETWEEN: Photo[] = [P.coworking, P.diving, P.sunset, P.dinner];

function BoardingPass({ code, name }: { code: string; name: string }) {
  const rows = [
    { k: 'Time zone', v: 'UTC−6' },
    { k: 'Min. stay', v: STATS[1].value },
    { k: 'Per month', v: STATS[0].value },
    { k: 'Internet', v: STATS[2].value },
  ];
  return (
    <div className="shadow-2xl rounded-[12px] overflow-hidden" style={{ backgroundColor: R.bg, color: R.text }} aria-label={`From ${name} to Roatán`}>
      <div className="px-6 pt-5 flex items-center justify-between">
        <Label>Boarding pass</Label>
        <Label color={R.orange}>Builders Node</Label>
      </div>
      <div className="px-6 pt-5 pb-6 flex items-end justify-between gap-4">
        <div>
          <Label>From</Label>
          <p className="m-0 mt-1 text-5xl md:text-6xl tracking-[-0.04em]">{code}</p>
          <p className="m-0 mt-1 text-xs" style={{ color: R.muted }}>{name}</p>
        </div>
        <div className="flex-1 flex items-center gap-2 pb-7" aria-hidden="true">
          <span className="flex-1 border-t border-dashed" style={{ borderColor: R.line }} />
          <Plane className="w-4 h-4" strokeWidth={1.4} />
          <span className="flex-1 border-t border-dashed" style={{ borderColor: R.line }} />
        </div>
        <div className="text-right">
          <Label>To</Label>
          <p className="m-0 mt-1 text-5xl md:text-6xl tracking-[-0.04em]">RTB</p>
          <p className="m-0 mt-1 text-xs" style={{ color: R.muted }}>Roatán</p>
        </div>
      </div>
      <dl className="m-0 px-6 py-5 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-dashed" style={{ borderColor: R.line }}>
        {rows.map((r) => (
          <div key={r.k}>
            <dt className={MONO} style={{ color: R.muted }}>{r.k}</dt>
            <dd className="m-0 mt-1 text-base whitespace-nowrap">{r.v}</dd>
          </div>
        ))}
      </dl>
      <div className="px-6 py-3.5 flex items-center justify-between" style={{ backgroundColor: R.brown, color: R.white }}>
        <span className={MONO}>Gate · Duna Tower, Próspera</span>
        <span aria-hidden="true" className="flex gap-[3px] h-5">
          {[2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 1, 3, 1].map((w, i) => (
            <span key={i} className="h-full bg-white/85" style={{ width: w }} />
          ))}
        </span>
      </div>
    </div>
  );
}

/** "City — Airline" list items as rows on a departures board. */
function DeparturesBoard({ items }: { items: string[] }) {
  const line = 'rgba(255,255,255,0.12)';
  return (
    <div className="rounded-[12px] overflow-hidden" style={{ backgroundColor: R.brown, color: R.white }}>
      <div className="px-5 py-4 flex items-center justify-between border-b" style={{ borderColor: line }}>
        <span className={`flex items-center gap-3 ${MONO}`}>
          <PlaneLanding className="w-4 h-4" strokeWidth={1.4} aria-hidden="true" /> To Roatán (RTB)
        </span>
        <span className={MONO} style={{ color: 'rgba(255,255,255,0.55)' }}>Routes</span>
      </div>
      <ul className="list-none m-0 p-0">
        {items.map((item) => {
          const [city, rest] = item.split(/\s+[—–-]\s+/, 2);
          return (
            <li key={item} className="px-5 py-3.5 grid grid-cols-12 gap-3 items-baseline border-b last:border-b-0" style={{ borderColor: line }}>
              <span className="col-span-12 sm:col-span-5 text-base">{rest ? city : item}</span>
              {rest ? <span className={`col-span-12 sm:col-span-7 ${MONO}`} style={{ color: 'rgba(255,255,255,0.6)' }}>{rest}</span> : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Block({ section, n }: { section: Section; n: number }) {
  return (
    <section className="border-t py-12 md:py-14" style={{ borderColor: R.line }}>
      <Label>{String(n).padStart(2, '0')}</Label>
      <h2 className={`mt-3 mb-5 ${H2} !text-2xl md:!text-[2rem]`}>{section.h}</h2>
      <Text section={section} />
      {section.list ? <Rows items={section.list} /> : null}
    </section>
  );
}

export function ColivingFromTemplate({ page }: { page: Landing }) {
  const origin = ORIGIN[page.slug] ?? { code: page.slug.slice(0, 3).toUpperCase(), name: page.slug };
  const sections = sectionsOf(page);
  // The flights section (the first one with a list, else the first) goes on the board.
  const flightsAt = Math.max(0, sections.findIndex((s) => s.list));
  const flights = sections[flightsAt];
  const [first, ...route] = sections.filter((_, i) => i !== flightsAt);

  return (
    <div style={{ backgroundColor: R.bg, color: R.text }}>
      <header className="relative overflow-hidden min-h-[86vh] flex items-center">
        <Img photo={{ ...P.room, src: page.cover, alt: page.coverAlt }} eager className="absolute inset-0 w-full h-full" />
        <span aria-hidden="true" className="absolute inset-0" style={{ background: 'linear-gradient(90deg, rgba(40,22,14,0.8) 0%, rgba(58,33,22,0.45) 55%, rgba(58,33,22,0.15) 100%)' }} />
        <div className={`relative w-full ${PAD} py-16 md:py-20 grid gap-12 lg:grid-cols-12 items-center text-white`}>
          <div className="lg:col-span-6">
            <Label color="rgba(255,255,255,0.75)">{page.eyebrow}</Label>
            <h1 className="mt-5 mb-0 text-5xl sm:text-6xl md:text-[4.6rem] font-normal tracking-[-0.035em] leading-[1.02]">{page.h1}</h1>
            <p className="mt-6 mb-0 max-w-xl text-lg leading-snug tracking-[-0.01em]" style={{ color: 'rgba(255,255,255,0.9)' }}>{page.intro}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Btn variant="light">Apply</Btn>
              <Btn variant="outline" href="/blog/how-to-get-to-roatan-from-the-us-and-canada">Travel guide</Btn>
            </div>
          </div>
          <div className="lg:col-span-6 lg:pl-8">
            <BoardingPass code={origin.code} name={origin.name} />
          </div>
        </div>
      </header>

      {/* Flights: copy on the left, the routes on a departures board. */}
      {flights ? (
        <section className={`${PAD} py-20 md:py-28 grid gap-10 lg:grid-cols-12 items-start`}>
          <div className="lg:col-span-5">
            <Label>Getting here</Label>
            <h2 className={`mt-4 mb-5 ${H2}`}>{flights.h}</h2>
            <Text section={flights} />
          </div>
          <div className="lg:col-span-7">
            {flights.list ? <DeparturesBoard items={flights.list} /> : <Img photo={P.trip} className="w-full aspect-[4/3]" />}
          </div>
        </section>
      ) : null}

      <Tiles
        tiles={[
          { bg: R.orange, fg: R.white, small: 'Time zone', big: 'UTC−6', title: 'All year, no daylight saving', note: 'Your working day stays in sync with home.' },
          { bg: R.blue, small: 'Price', big: '$999', title: 'A month, everything in', note: 'Studio, coworking, pool, gym, sauna and the community.' },
          { bg: R.brown, fg: R.white, small: 'Internet', big: '260', title: 'Mbps in the coworking', note: 'Calls, uploads and remote work without waiting.' },
          { bg: R.sage, small: 'Company', big: '40 min', title: 'To register in Próspera', note: 'Help with Próspera E-Residency is part of the stay.' },
        ]}
      />

      {first ? (
        <div className="pt-20 md:pt-28">
          <ShapedSection label="Before you go" section={first} photos={[P.beach, P.pool, P.diving]} />
        </div>
      ) : null}

      {/* The rest of the copy, with a photo after every few sections. */}
      <div className={`${PAD} pb-16`} style={{ backgroundColor: R.band }}>
        <div className="mx-auto max-w-3xl pt-8">
          {route.map((s, i) => (
            <div key={s.h}>
              <Block section={s} n={i + 1} />
              {i % 3 === 1 && BETWEEN[Math.floor(i / 3)] ? (
                <Img photo={BETWEEN[Math.floor(i / 3)]} className="w-full aspect-[16/9] mb-12 md:mb-14" />
              ) : null}
            </div>
          ))}
        </div>
      </div>

      <PriceCard />
      <RenewFaq page={page} />
    </div>
  );
}
