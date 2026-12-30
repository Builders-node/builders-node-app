import Link from 'next/link';
import { ArrowDown, ArrowUpRight, Asterisk, Building2, Clock, Gauge, Plane, Sparkles, Star, Sun, Waves, Wifi } from 'lucide-react';
import { colors } from '../../blog/_components/format';
import { DARK_PANEL, H2, Marker, PILL, STATS } from '../landingKit';
import type { Landing, Section } from '@/seo/landings';
import { ApplyButton, CtaBand, DotList, Faq, GhostButton, Img, P, Paras, Pricing, body, pad2, sectionsOf, splitSentence, type Photo } from './kit';

/**
 * Seven different coliving pages. Each one takes the page's copy from
 * seo/landings.ts unchanged and lays it out its own way, so the "coliving
 * for …" and "coliving from …" pages no longer look like one template.
 */

type Props = { page: Landing };
const LIGHT_CARD = 'hsl(0 0% 100% / 0.35)';
const WHITE_MUTED = 'hsl(0 0% 100% / 0.62)';

/** Every n-th section gets a photo, cycling through the list. */
const pick = (list: Photo[], i: number) => list[i % list.length];

// --- 1. Editorial: numbered stats rows, label/text rows, category list ------
// Used by: startup-founders

export function EditorialLayout({ page }: Props) {
  const sections = sectionsOf(page);
  const [lead, ...rest] = sections;
  const mid = Math.ceil(rest.length / 2);
  const photos = [P.pool, P.diving, P.trip];
  return (
    <>
      <header className="px-4 md:px-6 pt-4">
        <div className="relative overflow-hidden rounded-3xl min-h-[80vh] flex flex-col justify-end">
          <Img photo={{ ...P.room, src: page.cover, alt: page.coverAlt }} eager className="absolute inset-0 w-full h-full" />
          <span aria-hidden="true" className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(20,12,6,0.85) 0%, rgba(20,12,6,0.55) 55%, rgba(20,12,6,0.3) 100%)' }} />
          <div className="relative px-8 md:px-12 py-12 md:py-16 grid gap-10 lg:grid-cols-12 items-end text-white">
            <div className="lg:col-span-8">
              <p className="m-0 text-xs tracking-[0.25em] uppercase font-semibold" style={{ color: 'hsl(0 0% 100% / 0.75)' }}>{page.eyebrow}</p>
              <h1 className="mt-6 mb-0 text-5xl sm:text-6xl md:text-7xl lg:text-[5.5rem] font-light tracking-tight leading-[1.02] [text-wrap:balance]">{page.h1}</h1>
            </div>
            <div className="lg:col-span-4">
              <p className="m-0 text-lg font-light leading-relaxed" style={{ color: 'hsl(0 0% 100% / 0.85)' }}>{page.intro}</p>
              <div className="mt-8 flex flex-wrap items-center gap-6">
                <ApplyButton />
                <a href="#read" className="inline-flex items-center gap-2 text-xs tracking-[0.25em] uppercase font-semibold text-white">
                  Explore <ArrowDown className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Measured stats: a label, the lead as the heading, then numbered rows. */}
      <section id="read" className="px-8 md:px-12 py-24 md:py-32">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4"><Marker label="In numbers" /></div>
          <div className="lg:col-span-8">
            <h2 className="m-0 text-3xl md:text-5xl font-light tracking-tight leading-[1.1]">{lead.h}</h2>
          </div>
        </div>
        <dl className="mt-16 m-0 border-t" style={{ borderColor: colors.border }}>
          {STATS.map((s, i) => (
            <div
              key={s.value}
              className="grid grid-cols-12 gap-4 items-center border-b px-4 py-6 md:py-8"
              style={{ borderColor: colors.border, backgroundColor: i === 1 ? LIGHT_CARD : undefined }}
            >
              <span className="col-span-2 md:col-span-4 text-xs tracking-[0.15em]" style={{ color: colors.muted }}>/ {pad2(i + 1)}</span>
              <dt className="col-span-10 md:col-span-4 text-sm md:text-base font-light" style={{ color: colors.muted }}>{s.label}</dt>
              <dd className="col-span-12 md:col-span-4 m-0 text-4xl md:text-6xl font-light tracking-tight md:text-right">{s.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* The lead section beside a photo. */}
      <section className="px-8 md:px-12 pb-24 md:pb-32 grid gap-10 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7">
          <Marker label={page.eyebrow} />
          <div className="mt-8"><Paras section={lead} color={colors.text} className="!text-xl md:!text-2xl !leading-snug" /></div>
          {lead.list ? <DotList items={lead.list} /> : null}
        </div>
        <Img photo={P.talks} className="lg:col-span-5 w-full aspect-[4/5] rounded-2xl" />
      </section>

      {/* Label left, text right, one row per section. */}
      {rest.slice(0, mid).map((s, i) => (
        <EditorialRow key={s.h} section={s} n={i + 2} />
      ))}

      {/* A wide pull quote: the first sentence of the next section. */}
      {rest[mid]?.p?.[0] ? (
        <section className="px-8 md:px-12 py-24 md:py-32 grid gap-10 lg:grid-cols-12 items-center" style={{ backgroundColor: LIGHT_CARD }}>
          <div className="lg:col-span-5">
            <span aria-hidden="true" className="block text-6xl leading-none" style={{ color: colors.accent }}>&rdquo;</span>
            <p className="mt-6 mb-0 text-2xl md:text-3xl font-light tracking-tight leading-snug">{splitSentence(rest[mid].p![0])[0]}</p>
          </div>
          <Img photo={P.dinner} className="lg:col-span-7 w-full aspect-[16/10] rounded-2xl" />
        </section>
      ) : null}

      {rest.slice(mid).map((s, i) => (
        <EditorialRow key={s.h} section={s} n={mid + i + 2} photo={i === 1 ? pick(photos, i) : undefined} />
      ))}

      {/* What you get, as a category list with arrows. */}
      <section className="px-8 md:px-12 py-24 md:py-32">
        <Marker label="Inside Duna Tower" />
        <ul className="mt-10 list-none p-0 m-0 border-t" style={{ borderColor: colors.border }}>
          {[
            { icon: Building2, label: 'Your own studio', href: '/pricing' },
            { icon: Wifi, label: 'Coworking at 260 Mbps', href: '/pricing' },
            { icon: Waves, label: 'Pool, gym and sauna', href: '/pricing' },
            { icon: Sparkles, label: 'Help with Próspera E-Residency', href: '/glossary/e-residency' },
          ].map(({ icon: Icon, label, href }, i) => (
            <li key={label} className="border-b" style={{ borderColor: colors.border, backgroundColor: i === 1 ? LIGHT_CARD : undefined }}>
              <Link href={href} className="flex items-center gap-6 md:gap-16 px-2 py-5 md:py-6 transition-colors hover:bg-white/50">
                <Icon className="w-7 h-7 shrink-0" strokeWidth={1.2} aria-hidden="true" />
                <span className="flex-1 text-2xl md:text-3xl font-light tracking-tight">{label}</span>
                <ArrowUpRight className="w-5 h-5" strokeWidth={1.2} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Pricing align="left" label="Pricing" title="One price, everything in it" />
      <Faq page={page} variant="numbered" />
    </>
  );
}

function EditorialRow({ section, n, photo }: { section: Section; n: number; photo?: Photo }) {
  return (
    <section className="px-8 md:px-12">
      <div className="grid gap-6 lg:grid-cols-12 border-t py-12 md:py-16" style={{ borderColor: colors.border }}>
        <div className="lg:col-span-4">
          <span className="text-xs tracking-[0.15em]" style={{ color: colors.muted }}>{pad2(n)}</span>
        </div>
        <div className="lg:col-span-8">
          <h2 className="m-0 text-3xl md:text-4xl font-light tracking-tight leading-[1.1]">{section.h}</h2>
          <div className="mt-6 max-w-3xl"><Paras section={section} /></div>
          {section.list ? <DotList items={section.list} /> : null}
          {photo ? <Img photo={photo} className="mt-10 w-full aspect-[16/9] rounded-2xl" /> : null}
        </div>
      </div>
    </section>
  );
}

// --- 2. Platform: overlay hero with features, metric cards, column grid -----
// Used by: ai-founders, canada

export function PlatformLayout({ page }: Props) {
  const sections = sectionsOf(page);
  const [lead, ...rest] = sections;
  const grid = rest.slice(0, 4);
  const dark = rest.slice(4, 7);
  const after = rest.slice(7);
  const features = [
    { icon: Wifi, h: '260 Mbps internet', p: 'About 250 Mbps up, for calls, uploads and remote work.' },
    { icon: Clock, h: 'UTC−6 all year', p: 'Workdays overlap with teams across North America.' },
    { icon: Building2, h: 'One building', p: 'Studio, coworking, pool, gym and sauna in Duna Tower.' },
  ];
  const cards = [
    { value: '260', unit: 'Mbps', name: 'Download', photo: P.coworking, note: 'Large downloads, video calls and remote work without waiting.' },
    { value: '−6', unit: 'UTC', name: 'Time zone', photo: P.sunset, note: 'Central Standard Time all year, with no daylight saving.' },
    { value: '40', unit: 'min', name: 'Company setup', photo: P.eresidency, note: 'Register a business in Próspera in as little as 40 minutes.' },
    { value: '999', unit: 'USD', name: 'Per month', photo: P.room, note: 'Your own studio, coworking, pool, gym, sauna and the community.' },
    { value: '1', unit: 'month', name: 'Minimum stay', photo: P.talk, note: 'Most members come for one to three months of focused work.' },
  ];
  return (
    <>
      <header className="px-4 md:px-6 pt-4">
        <div className="relative overflow-hidden rounded-3xl min-h-[86vh] flex flex-col justify-between gap-10 text-white">
          <Img photo={{ ...P.room, src: page.cover, alt: page.coverAlt }} eager className="absolute inset-0 w-full h-full" />
          <span aria-hidden="true" className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(30,14,5,0.6) 0%, rgba(30,14,5,0.2) 40%, rgba(30,14,5,0.8) 100%)' }} />
          <div className="relative px-8 md:px-12 pt-12 md:pt-16">
            <p className="m-0 text-xs tracking-[0.25em] uppercase font-semibold" style={{ color: 'hsl(0 0% 100% / 0.75)' }}>{page.eyebrow}</p>
            <h1 className="mt-6 mb-0 max-w-4xl text-5xl sm:text-6xl md:text-7xl font-light tracking-tight leading-[1.02]">{page.h1}</h1>
          </div>
          <div className="relative px-8 md:px-12 pb-12 md:pb-14 grid gap-10 lg:grid-cols-2 items-end">
            <ul className="hidden md:block list-none p-0 m-0 space-y-5 max-w-sm">
              {features.map(({ icon: Icon, h, p }) => (
                <li key={h} className="flex gap-4">
                  <Icon className="w-6 h-6 shrink-0 mt-0.5" strokeWidth={1.4} aria-hidden="true" />
                  <span>
                    <span className="block text-sm font-medium">{h}</span>
                    <span className="block text-xs font-light leading-relaxed" style={{ color: 'hsl(0 0% 100% / 0.7)' }}>{p}</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="lg:justify-self-end max-w-lg">
              <p className="m-0 text-xl md:text-2xl font-light leading-snug">{page.intro}</p>
              <div className="mt-8"><ApplyButton /></div>
            </div>
          </div>
        </div>
      </header>

      <section className="px-8 md:px-12 pt-20 md:pt-28">
        <h2 className="m-0 flex items-center gap-3 text-xs tracking-[0.25em] uppercase font-semibold">
          <Asterisk className="w-5 h-5" style={{ color: colors.accent }} aria-hidden="true" /> {lead.h}
        </h2>
        <p className="mt-10 mb-0 max-w-5xl text-4xl sm:text-5xl md:text-6xl font-light tracking-tight leading-[1.08]">{splitSentence(lead.p?.[0] ?? '')[0]}</p>
        <div className="mt-10 max-w-3xl">
          {lead.p?.[0] && splitSentence(lead.p[0])[1] ? <p className={`${body} mt-0 mb-5`} style={{ color: colors.muted }}>{splitSentence(lead.p[0])[1]}</p> : null}
          <Paras section={{ h: lead.h, p: lead.p?.slice(1) }} />
          {lead.list ? <DotList items={lead.list} /> : null}
        </div>
      </section>

      {/* Metric cards over photos, scrolling sideways. */}
      <section aria-label="Builders Node in numbers" className="pt-16 md:pt-24">
        <ul className="list-none m-0 px-8 md:px-12 pb-4 flex gap-4 overflow-x-auto snap-x">
          {cards.map((c) => (
            <li key={c.name} className="relative shrink-0 snap-start w-[78vw] sm:w-[360px] aspect-[3/4] overflow-hidden rounded-2xl text-white">
              <Img photo={c.photo} className="absolute inset-0 w-full h-full" />
              <span aria-hidden="true" className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.45), rgba(0,0,0,0.05) 40%, rgba(0,0,0,0.55))' }} />
              <div className="relative p-5 flex items-start gap-4 border-b border-white/30">
                <span className="text-5xl font-light tracking-tight leading-none">{c.value}</span>
                <span className="text-xs pt-1" style={{ color: 'hsl(0 0% 100% / 0.75)' }}>{c.unit}</span>
                <span className="ml-auto text-sm font-light pl-4 border-l border-white/30">{c.name}</span>
              </div>
              <p className="absolute bottom-0 m-0 p-5 text-sm font-light leading-relaxed">{c.note}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Four sections as bordered columns. */}
      {grid.length ? (
        <section className="pt-24 md:pt-32">
          <p className="px-8 md:px-12 m-0 max-w-3xl text-4xl md:text-5xl font-light tracking-tight leading-[1.1]">
            Everything in one building.<br />{STATS[0].value} a month, all included.
          </p>
          <div className="mt-12 grid md:grid-cols-2 border-t" style={{ borderColor: colors.border }}>
            {grid.map((s, i) => (
              <article
                key={s.h}
                className={`px-8 md:px-12 py-12 border-b ${i % 2 === 1 ? 'md:border-l' : ''}`}
                style={{ borderColor: colors.border }}
              >
                {[Gauge, Sparkles, Sun, Waves][i] ? (() => { const Icon = [Gauge, Sparkles, Sun, Waves][i]; return <Icon className="w-8 h-8" strokeWidth={1.2} aria-hidden="true" />; })() : null}
                <h3 className="mt-10 mb-4 text-2xl md:text-3xl font-light tracking-tight">{s.h}</h3>
                <Paras section={s} />
                {s.list ? <DotList items={s.list} /> : null}
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {/* A dark band with the next few sections. */}
      {dark.length ? (
        <section className="mt-24 px-8 md:px-12 py-24 md:py-32 text-white" style={{ backgroundColor: DARK_PANEL }}>
          <p className="m-0 text-4xl md:text-6xl font-light tracking-tight leading-[1.05]">What if your month<br />was just for building…</p>
          <div className="mt-16 space-y-16">
            {dark.map((s, i) => (
              <div key={s.h} className="grid gap-6 lg:grid-cols-12 border-t pt-10" style={{ borderColor: 'hsl(0 0% 100% / 0.15)' }}>
                <span className="lg:col-span-2 text-xs tracking-[0.15em]" style={{ color: colors.accent }}>{pad2(i + 1)}</span>
                <h2 className="lg:col-span-4 m-0 text-3xl md:text-4xl font-light tracking-tight leading-[1.1]">{s.h}</h2>
                <div className="lg:col-span-6">
                  <Paras section={s} color={WHITE_MUTED} />
                  {s.list ? <DotList items={s.list} light /> : null}
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {after.map((s, i) => (
        <section key={s.h} className="px-8 md:px-12 py-16 md:py-20 grid gap-10 lg:grid-cols-2 items-center">
          <div className={i % 2 ? 'lg:order-2' : ''}>
            <h2 className={`m-0 ${H2} !text-4xl md:!text-5xl`}>{s.h}</h2>
            <div className="mt-6"><Paras section={s} /></div>
            {s.list ? <DotList items={s.list} /> : null}
          </div>
          <Img photo={pick([P.pool, P.diving, P.trip], i)} className="w-full aspect-[4/3] rounded-2xl" />
        </section>
      ))}

      <Pricing />
      <Faq page={page} variant="dark" />
    </>
  );
}

// --- 3. Cinematic: dark hero with an inset frame, fading statement, slices --
// Used by: software-engineers, united-states

export function CinematicLayout({ page }: Props) {
  const sections = sectionsOf(page);
  const [lead, ...rest] = sections;
  const [first, second] = splitSentence(lead.p?.[0] ?? '');
  const onDark = rest.slice(0, 3);
  const sticky = rest.slice(3);
  const slices = [P.coworking, P.pool, P.gym, P.room, P.diving, P.sunset, P.dinner];
  const captions = [
    { a: 'UTC−6', b: 'Your normal hours' },
    { a: '260 Mbps', b: 'Down, about 250 up' },
    { a: 'Duna Tower', b: 'Everything in one building' },
  ];
  return (
    <>
      <header className="px-4 md:px-6 pt-4">
        <div className="relative overflow-hidden rounded-3xl min-h-[80vh] flex flex-col justify-between text-white" style={{ backgroundColor: DARK_PANEL }}>
          <Img photo={{ ...P.room, src: page.cover, alt: page.coverAlt }} eager className="absolute inset-0 w-full h-full opacity-60" />
          <span aria-hidden="true" className="absolute inset-0" style={{ background: 'linear-gradient(90deg, rgba(10,8,6,0.85) 0%, rgba(10,8,6,0.35) 60%, rgba(10,8,6,0.2) 100%)' }} />
          <div className="relative px-8 md:px-12 pt-12 md:pt-16 max-w-4xl">
            <p className="m-0 text-xs tracking-[0.25em] uppercase font-semibold" style={{ color: 'hsl(0 0% 100% / 0.6)' }}>{page.eyebrow}</p>
            <h1 className="mt-6 mb-0 text-4xl sm:text-5xl md:text-6xl font-light tracking-tight leading-[1.1]">{page.h1}</h1>
            <p className="mt-6 mb-0 max-w-2xl text-lg font-light leading-relaxed" style={{ color: 'hsl(0 0% 100% / 0.75)' }}>{page.intro}</p>
            <div className="mt-8"><ApplyButton /></div>
          </div>
          <div className="relative px-8 md:px-12 pb-10 pt-16 flex flex-col md:flex-row md:items-end md:justify-between gap-8">
            <ul className="list-none p-0 m-0 flex flex-wrap gap-x-12 gap-y-4 text-sm">
              {captions.map((c) => (
                <li key={c.a}><span className="block">{c.a}</span><span className="block underline underline-offset-4" style={{ color: 'hsl(0 0% 100% / 0.7)' }}>{c.b}</span></li>
              ))}
            </ul>
            <Img photo={P.coworking} className="hidden md:block w-[300px] aspect-video rounded-xl border border-white/20" />
          </div>
        </div>
      </header>

      <section className="px-8 md:px-12 py-24 md:py-32">
        <h2 className="m-0 mb-8 text-xs tracking-[0.25em] uppercase font-semibold" style={{ color: colors.accentDark }}>{lead.h}</h2>
        <p className="m-0 max-w-4xl text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight leading-[1.15]">
          {first} <span style={{ color: 'hsl(0 0% 10% / 0.35)' }}>{second}</span>
        </p>
        <div className="mt-8 max-w-2xl"><Paras section={{ h: lead.h, p: lead.p?.slice(1) }} /></div>
        {lead.list ? <div className="max-w-2xl"><DotList items={lead.list} /></div> : null}
        <dl className="mt-20 m-0 grid grid-cols-2 lg:grid-cols-4 gap-y-10">
          {STATS.map((s) => (
            <div key={s.value}>
              <dt className="sr-only">{s.label}</dt>
              <dd className="m-0">
                <span className="block text-5xl md:text-6xl font-light tracking-tight whitespace-nowrap">{s.value}</span>
                <span className="mt-3 block text-sm" style={{ color: colors.muted }}>{s.label}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="px-8 md:px-12 py-24 md:py-32 text-white" style={{ backgroundColor: 'hsl(0 0% 4%)' }}>
        <p className="m-0 text-2xl md:text-3xl font-light">Inside Duna Tower</p>
        <div className="mt-10 flex gap-3 md:gap-5 h-[340px] md:h-[520px]" aria-label="Photos of Builders Node">
          {slices.map((ph, i) => (
            <figure key={ph.label} className={`group relative m-0 overflow-hidden rounded-xl transition-all duration-500 ${i === 2 ? 'flex-[6]' : 'flex-1 hover:flex-[3]'} ${i > 4 ? 'hidden md:block' : ''}`}>
              <Img photo={ph} className="w-full h-full" />
              <figcaption className={`absolute bottom-3 left-3 text-[11px] tracking-[0.2em] uppercase ${i === 2 ? '' : 'opacity-0 group-hover:opacity-100'} transition-opacity`}>{ph.label}</figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-20 grid gap-14 lg:grid-cols-3">
          {onDark.map((s) => (
            <div key={s.h}>
              <h2 className="m-0 text-2xl md:text-3xl font-light tracking-tight leading-[1.15]">{s.h}</h2>
              <div className="mt-5"><Paras section={s} color={WHITE_MUTED} className="!text-base" /></div>
              {s.list ? <DotList items={s.list} light /> : null}
            </div>
          ))}
        </div>
      </section>

      {/* Sticky heading on the left, text on the right. */}
      <div className="px-8 md:px-12 pt-12">
        {sticky.map((s) => (
          <section key={s.h} className="grid gap-6 lg:grid-cols-12 border-b py-14 md:py-20" style={{ borderColor: colors.border }}>
            <div className="lg:col-span-5">
              <h2 className="m-0 lg:sticky lg:top-28 text-3xl md:text-4xl font-light tracking-tight leading-[1.1]">{s.h}</h2>
            </div>
            <div className="lg:col-span-7">
              <Paras section={s} />
              {s.list ? <DotList items={s.list} /> : null}
            </div>
          </section>
        ))}
      </div>

      <Pricing label="The numbers" title="$999. Studio, desk, gym, pool." />
      <Faq page={page} variant="split" />
    </>
  );
}

// --- 4. Bento: split hero, a bento of numbers and photos, a ledger ----------
// Used by: crypto-builders, europe

export function BentoLayout({ page }: Props) {
  const sections = sectionsOf(page);
  const [lead, ...rest] = sections;
  return (
    <>
      <header className="px-8 md:px-12 pt-10 md:pt-14 grid gap-10 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between py-4">
          <div>
            <p className="m-0 text-xs tracking-[0.25em] uppercase font-semibold" style={{ color: colors.accentDark }}>{page.eyebrow}</p>
            <h1 className="mt-6 mb-0 text-5xl sm:text-6xl md:text-7xl font-light tracking-tight leading-[1.02] [text-wrap:balance]">{page.h1}</h1>
          </div>
          <div className="mt-10">
            <p className="m-0 max-w-xl text-lg md:text-xl font-light leading-relaxed" style={{ color: colors.muted }}>{page.intro}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ApplyButton />
              <GhostButton href="/coliving" label="All coliving guides" />
            </div>
          </div>
        </div>
        <Img photo={{ ...P.room, src: page.cover, alt: page.coverAlt }} eager className="lg:col-span-6 w-full h-[420px] lg:h-[640px] rounded-2xl" />
      </header>

      <section className="px-8 md:px-12 pt-24 md:pt-32">
        <div className="border-t pt-6" style={{ borderColor: colors.border }}>
          <h2 className="m-0 text-xs tracking-[0.25em] uppercase font-semibold" style={{ color: colors.accentDark }}>{lead.h}</h2>
          <div className="mt-6 grid gap-8 lg:grid-cols-2">
            <p className="m-0 text-3xl md:text-4xl font-light tracking-tight leading-[1.15]">{splitSentence(lead.p?.[0] ?? '')[0]}</p>
            <div>
              {splitSentence(lead.p?.[0] ?? '')[1] ? <p className={`${body} mt-0 mb-5`} style={{ color: colors.muted }}>{splitSentence(lead.p![0])[1]}</p> : null}
              <Paras section={{ h: lead.h, p: lead.p?.slice(1) }} />
              {lead.list ? <DotList items={lead.list} /> : null}
            </div>
          </div>
        </div>

        <div className="mt-14 grid gap-3 grid-cols-2 lg:grid-cols-4 lg:grid-rows-2 lg:h-[560px]">
          <BentoStat label={STATS[1].label} value={STATS[1].value} />
          <Img photo={P.coworking} className="row-span-2 w-full h-full min-h-[260px] rounded-2xl" />
          <BentoStat label={STATS[3].label} value={STATS[3].value} />
          <Img photo={P.pool} className="w-full h-full min-h-[200px] rounded-2xl" />
          <Img photo={P.talks} className="w-full h-full min-h-[200px] rounded-2xl" />
          <div className="col-span-2 relative overflow-hidden rounded-2xl p-6 flex flex-col justify-between text-white" style={{ background: 'linear-gradient(135deg, hsl(16 90% 38%), hsl(25 100% 50%))' }}>
            <span aria-hidden="true" className="absolute -right-24 -bottom-24 w-72 h-72 rounded-full border border-dashed border-white/50" />
            <p className="m-0 text-xs tracking-[0.25em] uppercase font-semibold">Per month</p>
            <div className="relative">
              <p className="m-0 text-5xl md:text-6xl font-light tracking-tight">{STATS[0].value}</p>
              <p className="mt-2 mb-0 text-sm font-light" style={{ color: 'hsl(0 0% 100% / 0.85)' }}>{STATS[0].label}, with coworking, pool, gym and sauna.</p>
            </div>
          </div>
        </div>
      </section>

      {/* The ledger: big number, heading, text in two columns. */}
      <div className="px-8 md:px-12 pt-24 md:pt-32">
        {rest.map((s, i) => (
          <section key={s.h} className="grid gap-6 lg:grid-cols-12 border-t py-12 md:py-16" style={{ borderColor: colors.border }}>
            <span className="lg:col-span-2 text-5xl md:text-6xl font-light tracking-tight" style={{ color: 'hsl(0 0% 10% / 0.18)' }}>{pad2(i + 1)}</span>
            <h2 className="lg:col-span-4 m-0 text-2xl md:text-3xl font-light tracking-tight leading-[1.15]">{s.h}</h2>
            <div className="lg:col-span-6">
              <Paras section={s} />
              {s.list ? (
                <ul className="mt-6 list-none p-0 m-0 flex flex-wrap gap-2">
                  {s.list.map((item) => (
                    <li key={item} className="rounded-full border px-4 py-2 text-sm font-light" style={{ borderColor: colors.border, backgroundColor: LIGHT_CARD }}>{item}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          </section>
        ))}
      </div>

      <Pricing />
      <Faq page={page} variant="center" />
    </>
  );
}

function BentoStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl p-6 flex flex-col justify-between min-h-[200px]" style={{ backgroundColor: LIGHT_CARD, border: `1px solid ${colors.border}` }}>
      <p className="m-0 text-[10px] tracking-[0.2em] uppercase font-semibold" style={{ color: colors.muted }}>Builders Node</p>
      <div>
        <p className="m-0 text-4xl md:text-5xl font-light tracking-tight">{value}</p>
        <p className="mt-2 mb-0 text-sm font-light" style={{ color: colors.muted }}>{label}</p>
      </div>
    </div>
  );
}

// --- 5. Gallery: centred text hero, badge carousel, icon cards, zig-zag -----
// Used by: digital-nomads

export function GalleryLayout({ page }: Props) {
  const sections = sectionsOf(page);
  const [lead, ...rest] = sections;
  const reel: Photo[] = [{ ...P.room, src: page.cover, alt: page.coverAlt, label: page.eyebrow }, P.beach, P.diving, P.coworking, P.trip, P.pool, P.dinner];
  const cards = [
    { icon: Plane, h: 'Nonstop from North America', p: 'Miami, Houston, Dallas, Atlanta, Denver and Toronto.' },
    { icon: Building2, h: 'A real home base', p: 'Your own furnished studio with a kitchen and AC.' },
    { icon: Waves, h: 'On the reef', p: 'The Mesoamerican Barrier Reef is minutes away.' },
  ];
  const zig = [P.room, P.diving, P.coworking, P.beach, P.trip, P.pool, P.dinner, P.tennis];
  return (
    <>
      <header className="px-8 md:px-12 pt-16 md:pt-24 text-center">
        <p className="m-0 text-xs tracking-[0.25em] uppercase font-semibold" style={{ color: colors.accentDark }}>{page.eyebrow}</p>
        <h1 className="mx-auto mt-6 mb-0 max-w-4xl text-5xl sm:text-6xl md:text-7xl font-light tracking-tight leading-[1.02] [text-wrap:balance]">{page.h1}</h1>
        <p className="mx-auto mt-6 mb-0 max-w-2xl text-lg md:text-xl font-light leading-relaxed" style={{ color: colors.muted }}>{page.intro}</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <ApplyButton />
          <GhostButton href="/coliving" label="All coliving guides" />
        </div>
      </header>

      <section aria-label="Photos of Builders Node" className="pt-16 md:pt-20">
        <ul className="list-none m-0 px-4 md:px-6 pb-4 flex gap-3 overflow-x-auto snap-x">
          {reel.map((ph, i) => (
            <li key={ph.label} className="relative shrink-0 snap-start w-[80vw] sm:w-[440px] h-[300px] md:h-[380px] overflow-hidden rounded-2xl">
              <Img photo={ph} eager={i === 0} className="w-full h-full" />
              <span className="absolute top-4 left-4 rounded-full bg-white px-3 py-1.5 text-[10px] tracking-[0.2em] uppercase font-semibold" style={{ color: colors.text }}>{ph.label}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="px-8 md:px-12 py-24 md:py-32 text-center">
        <h2 className="m-0 text-xs tracking-[0.25em] uppercase font-semibold" style={{ color: colors.accentDark }}>{lead.h}</h2>
        <p className="mx-auto mt-8 mb-0 max-w-4xl text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight leading-[1.15] [text-wrap:balance]">{splitSentence(lead.p?.[0] ?? '')[0]}</p>
        <div className="mx-auto mt-8 max-w-2xl">
          {splitSentence(lead.p?.[0] ?? '')[1] ? <p className={`${body} mt-0 mb-5`} style={{ color: colors.muted }}>{splitSentence(lead.p![0])[1]}</p> : null}
          <Paras section={{ h: lead.h, p: lead.p?.slice(1) }} />
        </div>
        {lead.list ? <div className="mx-auto max-w-2xl text-left"><DotList items={lead.list} /></div> : null}
        <ul className="mx-auto mt-16 max-w-4xl grid gap-3 sm:grid-cols-3 list-none p-0 text-left">
          {cards.map(({ icon: Icon, h, p }) => (
            <li key={h} className="rounded-2xl bg-white p-5">
              <span className="inline-flex w-10 h-10 items-center justify-center rounded-lg" style={{ backgroundColor: 'hsl(30 30% 93%)' }}>
                <Icon className="w-5 h-5" strokeWidth={1.4} aria-hidden="true" />
              </span>
              <p className="mt-8 mb-1 text-sm font-medium">{h}</p>
              <p className="m-0 text-sm font-light" style={{ color: colors.muted }}>{p}</p>
            </li>
          ))}
        </ul>
      </section>

      {rest.map((s, i) => (
        <section key={s.h} className="px-8 md:px-12 py-12 md:py-16 grid gap-10 lg:gap-16 lg:grid-cols-2 items-center">
          <div className={i % 2 ? 'lg:order-2' : ''}>
            <div className="relative">
              <Img photo={zig[i % zig.length]} className="w-full aspect-[4/3] rounded-2xl" />
              <span className="absolute top-4 left-4 rounded-full bg-white px-3 py-1.5 text-[10px] tracking-[0.2em] uppercase font-semibold" style={{ color: colors.text }}>{zig[i % zig.length].label}</span>
            </div>
          </div>
          <div>
            <h2 className="m-0 text-3xl md:text-5xl font-light tracking-tight leading-[1.1]">{s.h}</h2>
            <div className="mt-6"><Paras section={s} /></div>
            {s.list ? <DotList items={s.list} /> : null}
          </div>
        </section>
      ))}

      <Pricing label="Your base" title="One month. One price." />
      <Faq page={page} variant="center" />
    </>
  );
}

// --- 6. Showcase: photo with floating chips beside the heading, cards -------
// Used by: content-creators

export function ShowcaseLayout({ page }: Props) {
  const sections = sectionsOf(page);
  const [lead, ...rest] = sections;
  const chips = ['250 Mbps upload', 'Reef and jungle nearby', 'Sunsets over the sea', 'Ocean-view coworking', 'Your own studio'];
  const strip = [P.sunset, P.diving, P.beach, P.trip, P.talks, P.pool];
  return (
    <>
      <header className="px-8 md:px-12 pt-10 md:pt-14 grid gap-10 lg:grid-cols-12">
        <div className="relative lg:col-span-6 overflow-hidden rounded-2xl min-h-[460px] lg:min-h-[620px]">
          <Img photo={{ ...P.room, src: page.cover, alt: page.coverAlt }} eager className="absolute inset-0 w-full h-full" />
          <ul aria-hidden="true" className="absolute inset-0 list-none m-0 p-6 flex flex-col justify-center gap-3">
            {chips.map((c, i) => (
              <li
                key={c}
                className={`flex items-center gap-3 rounded-full px-4 py-3 backdrop-blur-md ${i === 2 ? 'bg-white scale-105 shadow-lg max-w-sm' : 'bg-white/35 max-w-[280px]'}`}
                style={{ marginLeft: i === 2 ? '1rem' : `${(i % 2) * 2 + 2}rem` }}
              >
                <span className="inline-flex w-8 h-8 items-center justify-center rounded-full" style={{ backgroundColor: i === 2 ? colors.accent : 'hsl(0 0% 100% / 0.5)' }}>
                  <Star className="w-4 h-4" fill={i === 2 ? '#fff' : 'none'} color={i === 2 ? '#fff' : colors.text} aria-hidden="true" />
                </span>
                <span className={`text-sm ${i === 2 ? 'font-medium' : 'font-light'}`} style={{ color: colors.text }}>{c}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-6 flex flex-col justify-between gap-10 py-2">
          <div>
            <span className="inline-block rounded-full border px-3 py-1.5 text-[10px] tracking-[0.2em] uppercase font-semibold" style={{ borderColor: colors.border }}>{page.eyebrow}</span>
            <h1 className="mt-6 mb-0 text-5xl sm:text-6xl font-light tracking-tight leading-[1.05]">{page.h1}</h1>
            <p className="mt-6 mb-0 max-w-xl text-lg font-light leading-relaxed" style={{ color: colors.muted }}>{page.intro}</p>
            <div className="mt-8"><ApplyButton /></div>
          </div>
          <figure className="m-0 rounded-2xl bg-white p-6">
            <div className="flex gap-1" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((n) => <Star key={n} className="w-4 h-4" fill={colors.accent} color={colors.accent} />)}
            </div>
            <blockquote className="mt-4 mb-0 text-base font-medium leading-snug">{lead.p?.[0]}</blockquote>
            <figcaption className="mt-4"><h2 className="m-0 text-xs font-normal" style={{ color: colors.muted }}>{lead.h}</h2></figcaption>
          </figure>
        </div>
      </header>

      {(lead.p && lead.p.length > 1) || lead.list ? (
      <section className="px-8 md:px-12 pt-24 md:pt-32 text-center">
        {lead.p && lead.p.length > 1 ? (
          <p className="mx-auto m-0 mb-0 max-w-4xl text-3xl md:text-4xl font-medium tracking-tight leading-[1.2] [text-wrap:balance]">{lead.p[1]}</p>
        ) : null}
        <div className="mx-auto mt-6 max-w-2xl"><Paras section={{ h: lead.h, p: lead.p?.slice(2) }} /></div>
        {lead.list ? <div className="mx-auto max-w-2xl text-left"><DotList items={lead.list} /></div> : null}
      </section>
      ) : null}

      <section aria-label="Photos from Roatán" className="pt-16 md:pt-24">
        <ul className="list-none m-0 px-4 md:px-6 pb-4 flex gap-3 overflow-x-auto snap-x">
          {strip.map((ph) => (
            <li key={ph.label} className="relative shrink-0 snap-start w-[70vw] sm:w-[340px] aspect-[4/5] overflow-hidden rounded-xl">
              <Img photo={ph} className="w-full h-full" />
              <span className="absolute top-3 left-3 rounded-full bg-white px-3 py-1.5 text-[10px] tracking-[0.2em] uppercase font-semibold" style={{ color: colors.text }}>{ph.label}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Sections as white cards, two per row. */}
      <section className="px-8 md:px-12 py-24 md:py-32">
        <div className="grid gap-4 md:grid-cols-2">
          {rest.map((s, i) => (
            <article key={s.h} className={`rounded-2xl bg-white p-8 md:p-10 ${i === 0 && rest.length % 2 === 1 ? 'md:col-span-2' : ''}`}>
              <span className="inline-flex w-10 h-10 items-center justify-center rounded-lg" style={{ backgroundColor: 'hsl(30 30% 93%)' }}>
                <span className="text-xs tracking-[0.1em]" style={{ color: colors.accentDark }}>{pad2(i + 1)}</span>
              </span>
              <h2 className="mt-8 mb-5 text-2xl md:text-3xl font-light tracking-tight leading-[1.15]">{s.h}</h2>
              <Paras section={s} className="!text-base" />
              {s.list ? <DotList items={s.list} /> : null}
            </article>
          ))}
        </div>
      </section>

      <CtaBand text="Your next story starts on Roatán." />
      <Pricing />
      <Faq page={page} variant="split" />
    </>
  );
}

// --- 7. Steps: left-aligned hero, a sticky table of contents, a quote ------
// Used by: indie-hackers, united-kingdom

export function StepsLayout({ page }: Props) {
  const sections = sectionsOf(page);
  const quoteAt = Math.min(3, sections.length - 1);
  const quote = sections[quoteAt]?.p?.[0];
  return (
    <>
      <header className="px-8 md:px-12 pt-12 md:pt-20">
        <p className="m-0 text-xs tracking-[0.25em] uppercase font-semibold" style={{ color: colors.accentDark }}>{page.eyebrow}</p>
        <div className="mt-6 grid gap-8 lg:grid-cols-12 items-end">
          <h1 className="lg:col-span-8 m-0 text-5xl sm:text-6xl md:text-7xl lg:text-[5.5rem] font-light tracking-tight leading-[1.02] [text-wrap:balance]">{page.h1}</h1>
          <div className="lg:col-span-4">
            <p className="m-0 text-lg font-light leading-relaxed" style={{ color: colors.muted }}>{page.intro}</p>
            <div className="mt-8"><ApplyButton /></div>
          </div>
        </div>
        <div className="relative mt-12 md:mt-16">
          <Img photo={{ ...P.room, src: page.cover, alt: page.coverAlt }} eager className="w-full rounded-2xl aspect-[4/3] md:aspect-[21/9]" />
          <dl className="m-0 md:absolute md:bottom-6 md:left-6 md:right-6 mt-4 grid grid-cols-2 md:grid-cols-4 gap-2">
            {STATS.map((s) => (
              <div key={s.value} className="rounded-xl p-4 md:bg-white/85 md:backdrop-blur" style={{ backgroundColor: undefined }}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="m-0">
                  <span className="block text-2xl md:text-3xl font-light tracking-tight whitespace-nowrap">{s.value}</span>
                  <span className="mt-1 block text-xs font-light" style={{ color: colors.muted }}>{s.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      {/* How it reads: a sticky list of steps beside the copy. */}
      <section className="px-8 md:px-12 py-24 md:py-32 grid gap-12 lg:grid-cols-12" style={{ backgroundColor: LIGHT_CARD }}>
        <nav aria-label="On this page" className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <Marker label="On this page" />
            <ol className="mt-8 list-none p-0 m-0 border-t" style={{ borderColor: colors.border }}>
              {sections.map((s, i) => (
                <li key={s.h} className="border-b" style={{ borderColor: colors.border }}>
                  <a href={`#s${i + 1}`} className="flex gap-4 py-3 text-[11px] tracking-[0.18em] uppercase hover:opacity-70" style={{ color: i === 0 ? colors.text : colors.muted }}>
                    {i === 0 ? <span aria-hidden="true" className="mt-1 h-2 w-2 shrink-0" style={{ backgroundColor: colors.text }} /> : <span aria-hidden="true" className="w-2 shrink-0" />}
                    {s.h}
                  </a>
                </li>
              ))}
            </ol>
            <div className="mt-8"><ApplyButton label="Apply now" /></div>
          </div>
        </nav>
        <div className="lg:col-span-8 space-y-20">
          {sections.map((s, i) => (
            <div key={s.h}>
              <section id={`s${i + 1}`} className="scroll-mt-28">
                <p className="m-0 text-xs tracking-[0.15em]" style={{ color: colors.muted }}>Part {pad2(i + 1)}</p>
                <h2 className="mt-4 mb-6 text-3xl md:text-4xl font-light tracking-tight leading-[1.1]">{s.h}</h2>
                <Paras section={s} />
                {s.list ? <DotList items={s.list} /> : null}
                {i === 1 ? <Img photo={P.coworking} className="mt-10 w-full aspect-[16/9] rounded-2xl" /> : null}
                {i === 5 ? <Img photo={P.sunset} className="mt-10 w-full aspect-[16/9] rounded-2xl" /> : null}
              </section>
              {i === quoteAt - 1 && quote ? (
                <figure className="mt-20 m-0 rounded-2xl overflow-hidden grid md:grid-cols-2" style={{ backgroundColor: DARK_PANEL }}>
                  <div className="p-8 md:p-10 text-white flex flex-col justify-between gap-8">
                    <span aria-hidden="true" className="text-6xl leading-none" style={{ color: colors.accent }}>&rdquo;</span>
                    <blockquote className="m-0 text-xl md:text-2xl font-light leading-snug">{splitSentence(quote)[0]}</blockquote>
                    <figcaption className="text-xs tracking-[0.2em] uppercase" style={{ color: WHITE_MUTED }}>Builders Node</figcaption>
                  </div>
                  <Img photo={P.demo} className="w-full h-full min-h-[260px]" />
                </figure>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      <Pricing />
      <Faq page={page} variant="numbered" />
      <section className="px-8 md:px-12 pb-8 text-center">
        <Link href="/coliving" className={`${PILL} border hover:bg-white`} style={{ borderColor: colors.border, color: colors.text }}>All coliving guides</Link>
      </section>
    </>
  );
}

// --- Which page gets which ---------------------------------------------------

export const LAYOUTS = {
  editorial: EditorialLayout,
  platform: PlatformLayout,
  cinematic: CinematicLayout,
  bento: BentoLayout,
  gallery: GalleryLayout,
  showcase: ShowcaseLayout,
  steps: StepsLayout,
};

const BY_SLUG: Record<string, keyof typeof LAYOUTS> = {
  'startup-founders': 'editorial',
  'ai-founders': 'platform',
  'software-engineers': 'cinematic',
  'crypto-builders': 'bento',
  'digital-nomads': 'gallery',
  'content-creators': 'showcase',
  'indie-hackers': 'steps',
  'united-states': 'cinematic',
  canada: 'platform',
  'united-kingdom': 'steps',
  europe: 'bento',
};

export function layoutFor(page: Landing) {
  return LAYOUTS[BY_SLUG[page.slug] ?? 'editorial'];
}
