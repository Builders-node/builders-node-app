import Link from 'next/link';
import type { ReactNode } from 'react';
import { colors } from '../blog/_components/format';

/** Shared pieces for the landing-style pages (About, coliving pages). */

export const DARK_PANEL = 'hsl(24 14% 9%)';

export const STATS = [
  { value: '$999', label: 'a month, private apartment included' },
  { value: '1 month', label: 'minimum stay' },
  { value: '260 Mbps', label: 'internet in the coworking' },
  { value: '40 min', label: 'to register a company in Próspera' },
];

export const PILL =
  'inline-flex items-center justify-center rounded-full px-8 py-4 text-xs tracking-[0.25em] uppercase font-semibold transition-all duration-300 hover:scale-105';

export const H2 = 'text-4xl md:text-6xl font-light tracking-tight leading-[1.05]';

/** Section eyebrow: a short label in the accent colour, no numbering. */
export function Marker({ label, light = false }: { n?: string; label: string; light?: boolean }) {
  return (
    <p className="text-xs tracking-[0.25em] uppercase font-semibold m-0" style={{ color: light ? colors.accent : colors.accentDark }}>
      {label}
    </p>
  );
}

/** Full-width photo with a centred heading, intro and two buttons. */
export function PhotoHero({
  image,
  alt,
  eyebrow,
  title,
  intro,
  secondary,
}: {
  image: string;
  alt: string;
  eyebrow: string;
  title: ReactNode;
  intro: string;
  secondary: { label: string; href: string };
}) {
  return (
    <header className="px-4 md:px-6 pt-4">
      <div className="relative overflow-hidden rounded-3xl min-h-[78vh] md:min-h-[82vh] flex items-center justify-center">
        <img src={image} alt={alt} className="absolute inset-0 w-full h-full object-cover" fetchPriority="high" />
        <span
          aria-hidden="true"
          className="absolute inset-0"
          style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.5) 50%, rgba(0,0,0,0.4) 100%)' }}
        />
        <div className="relative px-8 md:px-12 py-16 max-w-4xl text-white text-center flex flex-col items-center">
          <p className="text-xs tracking-[0.25em] uppercase font-semibold" style={{ color: 'hsl(0 0% 100% / 0.75)' }}>{eyebrow}</p>
          <h1 className="mt-6 text-5xl sm:text-6xl md:text-7xl font-light tracking-tight leading-[1.02]">{title}</h1>
          <p className="mt-6 text-lg md:text-xl font-light leading-relaxed max-w-2xl mx-auto" style={{ color: 'hsl(0 0% 100% / 0.85)' }}>
            {intro}
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              href="/apply"
              className={`${PILL} text-white`}
              style={{ backgroundColor: colors.accent, boxShadow: '0 10px 28px rgba(234, 84, 4, 0.5)' }}
            >
              Apply
            </Link>
            <Link href={secondary.href} className={`${PILL} border text-white hover:bg-white hover:text-black`} style={{ borderColor: 'hsl(0 0% 100% / 0.5)' }}>
              {secondary.label}
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}

export function StatsStrip() {
  return (
    <section aria-label="Builders Node in numbers" className="px-8 md:px-12 pt-12 md:pt-16">
      <dl className="grid grid-cols-2 lg:grid-cols-4 border-t m-0" style={{ borderColor: colors.border }}>
        {STATS.map((s, i) => (
          <div
            key={s.value}
            className={`py-8 pr-6 ${i % 2 === 1 ? 'pl-6 border-l' : ''} ${i >= 2 ? 'border-t lg:border-t-0' : ''} ${i === 2 ? 'lg:pl-6 lg:border-l' : ''}`}
            style={{ borderColor: colors.border }}
          >
            <dt className="sr-only">{s.label}</dt>
            <dd className="m-0">
              <span className="block text-3xl md:text-5xl font-light tracking-tight whitespace-nowrap">{s.value}</span>
              <span className="mt-3 block text-sm font-light leading-snug" style={{ color: colors.muted }}>{s.label}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/**
 * The homepage's "( What Builders Node is )" block as a reusable piece: a
 * small bracketed label and one large centred sentence, optionally with a
 * short muted line under it.
 */
export function Statement({ label, text, note }: { label: string; text: ReactNode; note?: string }) {
  return (
    <section className="py-24 md:py-36 px-8 md:px-12 flex flex-col items-center text-center" aria-label={label}>
      <p className="m-0 text-sm md:text-base" style={{ color: colors.muted }}>( {label} )</p>
      <p className="mt-8 md:mt-10 mb-0 max-w-4xl text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight leading-[1.15]" style={{ color: colors.text }}>
        {text}
      </p>
      {note ? (
        <p className="mt-10 mb-0 max-w-2xl text-base md:text-lg font-light leading-relaxed" style={{ color: colors.muted }}>{note}</p>
      ) : null}
    </section>
  );
}
