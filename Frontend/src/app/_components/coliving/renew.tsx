import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { INCLUDED, type Landing, type Section } from '@/seo/landings';
import type { SiteLink } from '@/seo/links';
import { Img, P, type Photo } from './kit';

/**
 * The look of the coliving pages: a warm cream page, brown-black text,
 * orange / periwinkle / brown / sage tiles, tiny monospace labels, square
 * buttons and square photos, thin rules between rows.
 */

export const R = {
  bg: '#FAF8F1',
  band: '#EFECE2',
  text: '#26170F',
  muted: '#6F655D',
  line: 'rgba(38, 23, 15, 0.12)',
  brown: '#3A2116',
  orange: '#EA5404',
  blue: '#CDD6F6',
  sage: '#DCDACB',
  white: '#FFFFFF',
};

export const PAD = 'px-6 md:px-12 lg:px-16';
export const MONO = 'font-mono text-[10px] md:text-[11px] tracking-[0.14em] uppercase';
export const H2 = 'text-3xl md:text-[2.6rem] font-normal tracking-[-0.025em] leading-[1.1]';
export const TEXT = 'text-[15px] md:text-base leading-relaxed';

export function Label({ children, color = R.muted, className = '' }: { children: ReactNode; color?: string; className?: string }) {
  return <p className={`m-0 ${MONO} ${className}`} style={{ color }}>{children}</p>;
}

export function Btn({ href = '/apply', children, variant = 'dark' }: { href?: string; children: ReactNode; variant?: 'dark' | 'light' | 'outline' | 'line' }) {
  const style =
    variant === 'dark'
      ? { backgroundColor: R.orange, color: R.white }
      : variant === 'light'
        ? { backgroundColor: R.white, color: R.text }
        : variant === 'line'
          ? { border: `1px solid ${R.text}`, color: R.text }
          : { border: '1px solid rgba(255,255,255,0.6)', color: R.white };
  return (
    <Link href={href} className={`inline-flex items-center justify-center rounded-md px-5 py-3.5 ${MONO} transition-opacity hover:opacity-85`} style={style}>
      {children}
    </Link>
  );
}

export function Text({ section, color = R.muted, className = '' }: { section: Pick<Section, 'p'>; color?: string; className?: string }) {
  return (
    <>
      {section.p?.map((para) => (
        <p key={para.slice(0, 40)} className={`${TEXT} mt-0 mb-4 last:mb-0 ${className}`} style={{ color }}>
          {para}
        </p>
      ))}
    </>
  );
}

/** A list as thin ruled rows with a small square. */
export function Rows({ items }: { items: string[] }) {
  return (
    <ul className="mt-6 list-none p-0 m-0 border-t" style={{ borderColor: R.line }}>
      {items.map((item) => (
        <li key={item} className={`flex gap-4 items-baseline border-b py-3.5 ${TEXT}`} style={{ borderColor: R.line, color: R.text }}>
          <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 translate-y-[-2px]" style={{ backgroundColor: R.orange }} />
          {item}
        </li>
      ))}
    </ul>
  );
}

/** "Our numbers": a label and heading, then ruled rows; the second row opens up. */
export function StatRows({ label, title, stats }: { label: string; title: string; stats: { value: string; label: string; note: string }[] }) {
  return (
    <section className={`${PAD} py-20 md:py-28`}>
      <div className="grid gap-6 lg:grid-cols-12">
        <Label className="lg:col-span-5">{label}</Label>
        <h2 className={`lg:col-span-7 m-0 ${H2} max-w-xl`}>{title}</h2>
      </div>
      <div className="mt-14 border-t" style={{ borderColor: R.line }}>
        {stats.map((s, i) => {
          const open = i === 1;
          return (
            <div key={s.label} className="border-b" style={{ borderColor: R.line, backgroundColor: open ? R.band : undefined }}>
              <div className="grid gap-4 lg:grid-cols-12 px-4 py-6">
                <span className={`lg:col-span-5 ${MONO}`} style={{ color: R.muted }}>{open ? `/ ${String(i + 1).padStart(2, '0')}` : String(i + 1).padStart(2, '0')}</span>
                <div className="lg:col-span-7">
                  <Label>{s.label}</Label>
                  {!open ? <p className="m-0 mt-1 text-base" style={{ color: R.text }}>{s.value}</p> : null}
                </div>
              </div>
              {open ? (
                <div className="grid gap-6 lg:grid-cols-12 px-4 pb-6 items-end">
                  <div className="lg:col-span-5">
                    <div className="inline-flex flex-col justify-between w-[220px] h-[120px] p-4 rounded-[12px]" style={{ backgroundColor: R.brown, color: R.white }}>
                      <span className="inline-flex w-7 h-7 items-center justify-center rounded-md" style={{ backgroundColor: R.orange }} aria-hidden="true">
                        <span className="w-3 h-3 rounded-full border border-white/80" />
                      </span>
                      <span className={MONO} style={{ color: 'rgba(255,255,255,0.7)' }}>Builders Node · Próspera</span>
                    </div>
                  </div>
                  <div className="lg:col-span-7 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                    <div>
                      <p className="m-0 text-5xl md:text-6xl font-normal tracking-[-0.03em]" style={{ color: R.text }}>{s.value}</p>
                      <p className="m-0 mt-3 text-xs max-w-sm" style={{ color: R.muted }}>{s.note}</p>
                    </div>
                    <Btn>Apply</Btn>
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** Label and copy on the left, a square photo on the right. */
export function Split({ label, section, photo, heading }: { label: string; section: Section; photo: Photo; heading?: boolean }) {
  return (
    <section className={`${PAD} pb-20 md:pb-28 grid gap-10 lg:grid-cols-12 items-start`}>
      <div className="lg:col-span-7">
        {heading ? <h2 className={`m-0 ${MONO}`} style={{ color: R.muted }}>{label}</h2> : <Label>{label}</Label>}
        <div className="mt-6 max-w-2xl">
          {section.p?.map((para) => (
            <p key={para.slice(0, 40)} className="mt-0 mb-4 text-lg md:text-xl leading-snug tracking-[-0.01em]" style={{ color: R.text }}>{para}</p>
          ))}
          {section.list ? <Rows items={section.list} /> : null}
        </div>
      </div>
      <div className="lg:col-span-5 lg:col-start-9">
        <Img photo={photo} className="w-full aspect-[4/4.2]" />
      </div>
    </section>
  );
}

/** A list of things with an icon, a name and an arrow; the second row is tinted. */
export function CategoryList({ label, items }: { label: string; items: { icon: ReactNode; label: string; href: string }[] }) {
  return (
    <section className={`${PAD} pb-20 md:pb-28`}>
      <Label>{label}</Label>
      <ul className="mt-6 list-none p-0 m-0 border-t" style={{ borderColor: R.line }}>
        {items.map((it, i) => (
          <li key={it.label} className="border-b" style={{ borderColor: R.line, backgroundColor: i === 1 ? R.band : undefined }}>
            <Link href={it.href} className="grid grid-cols-12 items-center gap-4 px-1 py-4 transition-colors hover:bg-black/[0.03]">
              <span className="col-span-2 md:col-span-3" style={{ color: R.text }}>{it.icon}</span>
              <span className="col-span-8 md:col-span-8 text-xl md:text-2xl tracking-[-0.02em]" style={{ color: R.text }}>{it.label}</span>
              <span className="col-span-2 md:col-span-1 justify-self-end" style={{ color: R.muted }}><ArrowRight className="w-5 h-5" strokeWidth={1} aria-hidden="true" /></span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

type Tile = { title: string; note: string; bg: string; fg?: string; big: string; small: string };

/** Four coloured tiles with a small figure inside, title and note under each. */
export function Tiles({ tiles }: { tiles: Tile[] }) {
  return (
    <section className={`${PAD} pb-20 md:pb-28`}>
      <ul className="list-none p-0 m-0 grid gap-3 grid-cols-2 lg:grid-cols-4">
        {tiles.map((t) => (
          <li key={t.title}>
            <div className="aspect-[4/3] p-4 flex flex-col justify-between rounded-[12px]" style={{ backgroundColor: t.bg, color: t.fg ?? R.text }}>
              <span className={`self-start px-2 py-1 ${MONO}`} style={{ backgroundColor: 'rgba(255,255,255,0.85)', color: R.text }}>{t.small}</span>
              <span className="text-4xl md:text-5xl tracking-[-0.03em]">{t.big}</span>
            </div>
            <p className="m-0 mt-4 text-sm" style={{ color: R.text }}>{t.title}</p>
            <p className="m-0 mt-2 text-xs leading-relaxed" style={{ color: R.muted }}>{t.note}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** A wide photo with a quote card laid over its corner. */
export function PhotoQuote({ photo, quote, by }: { photo: Photo; quote: string; by: string }) {
  return (
    <section className={`${PAD} pb-20 md:pb-28`}>
      <figure className="relative m-0">
        <Img photo={photo} className="w-full aspect-[4/5] sm:aspect-[16/8]" />
        <div className="absolute left-4 top-4 md:left-6 md:top-6 max-w-sm p-5 backdrop-blur-md" style={{ backgroundColor: 'rgba(58,33,22,0.55)', color: R.white }}>
          <blockquote className="m-0 text-lg md:text-xl leading-snug tracking-[-0.01em]">&ldquo;{quote}&rdquo;</blockquote>
        </div>
        <figcaption className={`absolute left-4 bottom-4 md:left-6 md:bottom-6 ${MONO}`} style={{ color: 'rgba(255,255,255,0.85)' }}>— {by}</figcaption>
      </figure>
    </section>
  );
}

/** Pricing as a square card: price and what is included, a photo beside it. */
export function PriceCard() {
  return (
    <section className={`${PAD} py-20 md:py-28`} style={{ backgroundColor: R.band }} aria-labelledby="pricing">
      <div className="grid gap-6 lg:grid-cols-12">
        <Label className="lg:col-span-5">Pricing</Label>
        <h2 id="pricing" className={`lg:col-span-7 m-0 ${H2}`}>One price, everything in it.</h2>
      </div>
      <div className="mt-12 grid lg:grid-cols-2 rounded-[12px] overflow-hidden" style={{ backgroundColor: R.bg }}>
        <div className="p-6 md:p-10 flex flex-col justify-between gap-10">
          <div>
            <Label>Coliving · per month</Label>
            <p className="m-0 mt-4 text-6xl md:text-7xl tracking-[-0.04em]" style={{ color: R.text }}>
              $999<span style={{ color: 'rgba(38,23,15,0.3)' }}>/mo</span>
            </p>
            <Rows items={INCLUDED} />
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Btn>Apply</Btn>
            <Label>Stays of 1+ month</Label>
          </div>
        </div>
        <Img photo={P.room} className="w-full h-full min-h-[320px] rounded-none" />
      </div>
    </section>
  );
}

export function RenewFaq({ page }: { page: Landing }) {
  return (
    <section className={`${PAD} py-20 md:py-28 grid gap-10 lg:grid-cols-12`} aria-labelledby="faq">
      <div className="lg:col-span-5">
        <Label>FAQs</Label>
        <h2 id="faq" className={`mt-4 mb-0 ${H2} max-w-xs`}>Frequently asked questions.</h2>
        <Link href="/faq" className={`mt-6 inline-block ${MONO} underline underline-offset-4`} style={{ color: R.text }}>All questions</Link>
      </div>
      <div className="lg:col-span-7">
        {page.faq.map((item, i) => (
          <details key={item.q} className="group border-b py-5" style={{ borderColor: R.line }} open={i === 0}>
            <summary className="flex cursor-pointer list-none items-start gap-5 text-base" style={{ color: R.text }}>
              <span aria-hidden="true" className="w-4 shrink-0 text-lg leading-6 transition-transform group-open:rotate-45" style={{ color: R.muted }}>+</span>
              {item.q}
            </summary>
            <p className="mt-3 mb-0 pl-9 text-sm leading-relaxed" style={{ color: R.muted }}>{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function RenewLinks({ links, title = 'Keep exploring' }: { links: SiteLink[]; title?: string }) {
  return (
    <section className={`${PAD} py-16 border-t`} style={{ borderColor: R.line }} aria-label={title}>
      <Label>{title}</Label>
      <ul className="mt-6 list-none p-0 m-0 grid sm:grid-cols-2 lg:grid-cols-3 border-t" style={{ borderColor: R.line }}>
        {links.map((l) => (
          <li key={l.href} className="border-b" style={{ borderColor: R.line }}>
            <Link href={l.href} className="flex items-center justify-between gap-4 py-4 pr-4 text-sm hover:opacity-70" style={{ color: R.text }}>
              {l.label}
              <ArrowRight className="w-4 h-4" strokeWidth={1} style={{ color: R.muted }} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
