import Link from 'next/link';
import { Plane, PlaneLanding } from 'lucide-react';
import { colors } from '../../blog/_components/format';
import { DARK_PANEL, Marker, PILL, STATS } from '../landingKit';
import type { Landing, Section } from '@/seo/landings';
import { ApplyButton, Faq, GhostButton, Img, P, Paras, Pricing, pad2, sectionsOf, type Photo } from './kit';

/**
 * The one template for the "coliving from …" pages, built around the trip:
 * a boarding pass beside the heading, a departures board for the flights,
 * the rest of the copy as stops on a route, the numbers on landing, then
 * pricing and the FAQ. The copy comes unchanged from seo/landings.ts.
 */

const WHITE_MUTED = 'hsl(0 0% 100% / 0.62)';
const LINE = 'hsl(0 0% 100% / 0.12)';

const ORIGIN: Record<string, { code: string; name: string }> = {
  'united-states': { code: 'USA', name: 'United States' },
  canada: { code: 'CAN', name: 'Canada' },
  'united-kingdom': { code: 'GBR', name: 'United Kingdom' },
  europe: { code: 'EUR', name: 'Europe' },
};

/** Photos between the stops, in order. */
const ROUTE_PHOTOS: Photo[] = [P.coworking, P.diving, P.sunset, P.dinner];

function BoardingPass({ code, name }: { code: string; name: string }) {
  const rows = [
    { k: 'Time zone', v: 'UTC−6' },
    { k: 'Minimum stay', v: STATS[1].value },
    { k: 'Per month', v: STATS[0].value },
    { k: 'Internet', v: STATS[2].value },
  ];
  return (
    <div className="relative rounded-2xl bg-white overflow-hidden shadow-lg rotate-[1.5deg]" aria-label={`From ${name} to Roatán`}>
      <div className="px-6 md:px-8 pt-6 flex items-center justify-between text-[10px] tracking-[0.2em] uppercase font-semibold" style={{ color: colors.muted }}>
        <span>Boarding pass</span>
        <span style={{ color: colors.accentDark }}>Builders Node</span>
      </div>
      <div className="px-6 md:px-8 pt-6 pb-8 flex items-end justify-between gap-4">
        <div>
          <p className="m-0 text-[10px] tracking-[0.2em] uppercase" style={{ color: colors.muted }}>From</p>
          <p className="m-0 mt-1 text-5xl md:text-6xl font-light tracking-tight">{code}</p>
          <p className="m-0 mt-1 text-sm font-light" style={{ color: colors.muted }}>{name}</p>
        </div>
        <div className="flex-1 flex items-center gap-2 pb-8" aria-hidden="true">
          <span className="flex-1 border-t border-dashed" style={{ borderColor: colors.border }} />
          <Plane className="w-5 h-5" style={{ color: colors.accent }} />
          <span className="flex-1 border-t border-dashed" style={{ borderColor: colors.border }} />
        </div>
        <div className="text-right">
          <p className="m-0 text-[10px] tracking-[0.2em] uppercase" style={{ color: colors.muted }}>To</p>
          <p className="m-0 mt-1 text-5xl md:text-6xl font-light tracking-tight">RTB</p>
          <p className="m-0 mt-1 text-sm font-light" style={{ color: colors.muted }}>Roatán</p>
        </div>
      </div>
      <dl className="m-0 px-6 md:px-8 pb-6 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-dashed pt-6" style={{ borderColor: colors.border }}>
        {rows.map((r) => (
          <div key={r.k}>
            <dt className="text-[10px] tracking-[0.2em] uppercase" style={{ color: colors.muted }}>{r.k}</dt>
            <dd className="m-0 mt-1 text-lg font-light whitespace-nowrap">{r.v}</dd>
          </div>
        ))}
      </dl>
      <div className="relative px-6 md:px-8 py-4 flex items-center justify-between text-white" style={{ backgroundColor: colors.accent }}>
        <span aria-hidden="true" className="absolute -top-3 -left-3 w-6 h-6 rounded-full" style={{ backgroundColor: 'hsl(30 30% 93%)' }} />
        <span aria-hidden="true" className="absolute -top-3 -right-3 w-6 h-6 rounded-full" style={{ backgroundColor: 'hsl(30 30% 93%)' }} />
        <span className="text-[10px] tracking-[0.2em] uppercase font-semibold">Gate · Duna Tower, Próspera</span>
        <span aria-hidden="true" className="flex gap-[3px] h-6">
          {[2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 1, 3, 1].map((w, i) => (
            <span key={i} className="h-full bg-white/90" style={{ width: w }} />
          ))}
        </span>
      </div>
    </div>
  );
}

/** "City — Airline" list items as rows on a departures board. */
function DeparturesBoard({ items }: { items: string[] }) {
  return (
    <div className="rounded-2xl overflow-hidden text-white" style={{ backgroundColor: DARK_PANEL }}>
      <div className="px-6 py-4 flex items-center justify-between border-b" style={{ borderColor: LINE }}>
        <span className="flex items-center gap-3 text-[11px] tracking-[0.2em] uppercase font-semibold">
          <PlaneLanding className="w-4 h-4" style={{ color: colors.accent }} aria-hidden="true" /> To Roatán (RTB)
        </span>
        <span className="text-[11px] tracking-[0.2em] uppercase" style={{ color: WHITE_MUTED }}>Routes</span>
      </div>
      <ul className="list-none m-0 p-0">
        {items.map((item) => {
          const [city, rest] = item.split(/\s+[—–-]\s+/, 2);
          return (
            <li key={item} className="px-6 py-4 grid grid-cols-12 gap-3 items-baseline border-b last:border-b-0" style={{ borderColor: LINE }}>
              <span className="col-span-12 sm:col-span-5 text-lg font-light">{rest ? city : item}</span>
              {rest ? <span className="col-span-12 sm:col-span-7 text-sm font-light" style={{ color: WHITE_MUTED }}>{rest}</span> : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Stop({ section, n }: { section: Section; n: number }) {
  return (
    <section className="relative pl-10 md:pl-16 pb-16 md:pb-20">
      <span aria-hidden="true" className="absolute left-0 top-1 w-4 h-4 rounded-full border-4" style={{ borderColor: colors.accent, backgroundColor: 'hsl(30 30% 93%)' }} />
      <p className="m-0 text-xs tracking-[0.25em] uppercase font-semibold" style={{ color: colors.accentDark }}>Stop {pad2(n)}</p>
      <h2 className="mt-3 mb-6 text-3xl md:text-4xl font-light tracking-tight leading-[1.1]">{section.h}</h2>
      <div className="max-w-3xl"><Paras section={section} /></div>
      {section.list ? (
        <ul className="mt-6 list-none p-0 m-0 flex flex-wrap gap-2">
          {section.list.map((item) => (
            <li key={item} className="rounded-full border px-4 py-2 text-sm font-light" style={{ borderColor: colors.border, backgroundColor: 'hsl(0 0% 100% / 0.45)' }}>{item}</li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

export function ColivingFromTemplate({ page }: { page: Landing }) {
  const origin = ORIGIN[page.slug] ?? { code: page.slug.slice(0, 3).toUpperCase(), name: page.slug };
  const sections = sectionsOf(page);
  // The flights section (the first one with a list, else the first) goes on the board.
  const flightsAt = Math.max(0, sections.findIndex((s) => s.list));
  const flights = sections[flightsAt];
  const route = sections.filter((_, i) => i !== flightsAt);

  return (
    <>
      <header className="px-8 md:px-12 pt-10 md:pt-16 grid gap-12 lg:grid-cols-12 items-center">
        <div className="lg:col-span-6">
          <p className="m-0 text-xs tracking-[0.25em] uppercase font-semibold" style={{ color: colors.accentDark }}>{page.eyebrow}</p>
          <h1 className="mt-6 mb-0 text-5xl sm:text-6xl md:text-7xl font-light tracking-tight leading-[1.02] [text-wrap:balance]">{page.h1}</h1>
          <p className="mt-6 mb-0 max-w-xl text-lg md:text-xl font-light leading-relaxed" style={{ color: colors.muted }}>{page.intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ApplyButton />
            <GhostButton href="/blog/how-to-get-to-roatan-from-the-us-and-canada" label="Travel guide" />
          </div>
        </div>
        <div className="lg:col-span-6 lg:pl-6">
          <BoardingPass code={origin.code} name={origin.name} />
        </div>
      </header>

      <section className="px-8 md:px-12 pt-16 md:pt-24">
        <div className="relative overflow-hidden rounded-2xl">
          <Img photo={{ ...P.room, src: page.cover, alt: page.coverAlt }} eager className="w-full aspect-[4/3] md:aspect-[21/9]" />
          <span className="absolute left-4 bottom-4 md:left-6 md:bottom-6 inline-flex items-center gap-3 rounded-full bg-white/90 backdrop-blur px-4 py-2 text-[11px] tracking-[0.2em] uppercase font-semibold">
            {origin.name} <Plane className="w-3.5 h-3.5" style={{ color: colors.accent }} aria-hidden="true" /> Roatán
          </span>
        </div>
      </section>

      {/* Flights: copy on the left, the routes on a departures board. */}
      {flights ? (
        <section className="px-8 md:px-12 py-24 md:py-32 grid gap-10 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5">
            <Marker label="Getting here" />
            <h2 className="mt-6 mb-6 text-4xl md:text-5xl font-light tracking-tight leading-[1.05]">{flights.h}</h2>
            <Paras section={flights} />
          </div>
          <div className="lg:col-span-7">
            {flights.list ? <DeparturesBoard items={flights.list} /> : <Img photo={P.trip} className="w-full aspect-[4/3] rounded-2xl" />}
          </div>
        </section>
      ) : null}

      {/* The rest of the copy as stops along a route. */}
      <div className="px-8 md:px-12">
        <div className="mx-auto max-w-5xl relative">
          <span aria-hidden="true" className="absolute left-[7px] top-2 bottom-0 border-l-2 border-dashed" style={{ borderColor: 'hsl(16 90% 45% / 0.35)' }} />
          {route.map((s, i) => (
            <div key={s.h}>
              <Stop section={s} n={i + 1} />
              {i % 3 === 1 && ROUTE_PHOTOS[Math.floor(i / 3)] ? (
                <div className="pl-10 md:pl-16 pb-16 md:pb-20">
                  <figure className="m-0 relative">
                    <Img photo={ROUTE_PHOTOS[Math.floor(i / 3)]} className="w-full aspect-[16/9] rounded-2xl" />
                    <figcaption className="absolute top-4 left-4 rounded-full bg-white px-3 py-1.5 text-[10px] tracking-[0.2em] uppercase font-semibold">
                      {ROUTE_PHOTOS[Math.floor(i / 3)].label}
                    </figcaption>
                  </figure>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </div>

      {/* On arrival: the numbers on a dark band. */}
      <section className="px-4 md:px-6 py-10">
        <div className="rounded-3xl px-8 md:px-12 py-16 md:py-20 text-white" style={{ backgroundColor: DARK_PANEL }}>
          <Marker label="When you land" light />
          <p className="mt-6 mb-0 max-w-3xl text-3xl md:text-5xl font-light tracking-tight leading-[1.1]">Your studio, the coworking and the pool are in one building.</p>
          <dl className="mt-14 m-0 grid grid-cols-2 lg:grid-cols-4 gap-y-10 border-t pt-10" style={{ borderColor: LINE }}>
            {STATS.map((s) => (
              <div key={s.value} className="pr-6">
                <dt className="sr-only">{s.label}</dt>
                <dd className="m-0">
                  <span className="block text-4xl md:text-5xl font-light tracking-tight whitespace-nowrap">{s.value}</span>
                  <span className="mt-3 block text-sm font-light" style={{ color: WHITE_MUTED }}>{s.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Pricing />
      <Faq page={page} variant="split" />
      <section className="px-8 md:px-12 pb-8 text-center">
        <Link href="/coliving" className={`${PILL} border hover:bg-white`} style={{ borderColor: colors.border, color: colors.text }}>All coliving guides</Link>
      </section>
    </>
  );
}
