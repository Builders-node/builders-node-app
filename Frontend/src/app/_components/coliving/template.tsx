import Link from 'next/link';
import { Asterisk, Building2, Clock, Wifi } from 'lucide-react';
import { colors } from '../../blog/_components/format';
import { DARK_PANEL, Marker, PILL, STATS } from '../landingKit';
import type { Landing } from '@/seo/landings';
import { ApplyButton, DotList, Faq, Img, P, Paras, Pricing, body, pad2, sectionsOf, splitSentence, type Photo } from './kit';

/**
 * The one template for the "coliving for …" and "coliving from …" pages:
 * a photo hero with features and the intro, the first section as a big
 * statement, a wide photo with the numbers on it, then the rest of the copy
 * beside a sticky table of contents, the pricing card and the FAQ. The copy
 * comes unchanged from seo/landings.ts.
 */

const LIGHT_CARD = 'hsl(0 0% 100% / 0.35)';
const WHITE_MUTED = 'hsl(0 0% 100% / 0.62)';

/** The wide photo under the statement, picked by slug so pages differ a little. */
const WIDE: Photo[] = [P.pool, P.coworking, P.sunset, P.dinner, P.room, P.beach, P.talks];
function wideFor(slug: string) {
  let h = 0;
  for (const c of slug) h = (h * 31 + c.charCodeAt(0)) % 997;
  return WIDE[h % WIDE.length];
}

export function ColivingTemplate({ page }: { page: Landing }) {
  const sections = sectionsOf(page);
  const [lead, ...rest] = sections;
  const wide = wideFor(page.slug);
  const quoteAt = Math.min(3, rest.length - 1);
  const quote = rest[quoteAt]?.p?.[0];
  const features = [
    { icon: Wifi, h: '260 Mbps internet', p: 'About 250 Mbps up, for calls, uploads and remote work.' },
    { icon: Clock, h: 'UTC−6 all year', p: 'Workdays overlap with teams across North America.' },
    { icon: Building2, h: 'One building', p: 'Studio, coworking, pool, gym and sauna in Duna Tower.' },
  ];
  return (
    <>
      <header className="px-4 md:px-6 pt-4">
        <div className="relative overflow-hidden rounded-3xl min-h-[86vh] flex flex-col justify-between gap-10 text-white">
          <Img photo={{ ...P.room, src: page.cover, alt: page.coverAlt }} eager className="absolute inset-0 w-full h-full" />
          <span aria-hidden="true" className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(30,14,5,0.6) 0%, rgba(30,14,5,0.35) 40%, rgba(30,14,5,0.85) 100%)' }} />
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

        <section aria-label="Builders Node in numbers" className="px-8 md:px-12 pt-16 md:pt-24">
        <div className="relative">
          <Img photo={wide} className="w-full rounded-2xl aspect-[4/3] md:aspect-[21/9]" />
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
      </section>

      {/* How it reads: a sticky list of steps beside the copy. */}
      <section className="px-8 md:px-12 py-24 md:py-32 grid gap-12 lg:grid-cols-12" style={{ backgroundColor: LIGHT_CARD }}>
        <nav aria-label="On this page" className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <Marker label="On this page" />
            <ol className="mt-8 list-none p-0 m-0 border-t" style={{ borderColor: colors.border }}>
              {rest.map((s, i) => (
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
          {rest.map((s, i) => (
            <div key={s.h}>
              <section id={`s${i + 1}`} className="scroll-mt-28">
                <p className="m-0 text-xs tracking-[0.15em]" style={{ color: colors.muted }}>Part {pad2(i + 1)}</p>
                <h2 className="mt-4 mb-6 text-3xl md:text-4xl font-light tracking-tight leading-[1.1]">{s.h}</h2>
                <Paras section={s} />
                {s.list ? <DotList items={s.list} /> : null}
                {i === 1 ? <Img photo={P.talks} className="mt-10 w-full aspect-[16/9] rounded-2xl" /> : null}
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
