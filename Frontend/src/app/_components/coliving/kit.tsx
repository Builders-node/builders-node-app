import Link from 'next/link';
import type { ReactNode } from 'react';
import { colors } from '../../blog/_components/format';
import { CompanySections } from '../CompanySections';
import { H2, Marker, PILL } from '../landingKit';
import { INCLUDED, type Landing, type Section } from '@/seo/landings';
import pool from '@/assets/life/pool.webp';
import dinner from '@/assets/life/community-dinner.webp';
import diving from '@/assets/life/diving.webp';
import trip from '@/assets/life/weekend-trip.webp';
import beach from '@/assets/life/beach-club.webp';
import gym from '@/assets/gallery-3.jpg';
import coworking from '@/assets/gallery-4.jpg';
import talks from '@/assets/gallery-9.webp';
import tennis from '@/assets/adv-tennis.webp';
import room from '@/assets/adv-room.jpg';
import meals from '@/assets/adv-meals.jpg';
import eresidency from '@/assets/adv-eresidency.jpg';
import mon from '@/assets/week/mon.webp';
import wed from '@/assets/week/wed.webp';
import thu from '@/assets/week/thu.webp';
import fri from '@/assets/week/fri.webp';
import sat from '@/assets/week/sat.webp';

/** Shared pieces for the coliving layouts in ./layouts.tsx. */

export type Photo = { src: string; alt: string; label: string };

export const P = {
  pool: { src: pool, alt: 'The pool at Duna Tower', label: 'Pool and sauna, 8th floor' },
  dinner: { src: dinner, alt: 'A community dinner at Builders Node', label: 'Community dinners' },
  diving: { src: diving, alt: 'Diving on the reef off Roatán', label: 'Diving the reef' },
  trip: { src: trip, alt: 'A weekend trip around Roatán', label: 'Weekend trips' },
  beach: { src: beach, alt: 'An afternoon at the beach club', label: 'Beach club' },
  gym: { src: gym, alt: 'The gym in Duna Tower', label: 'Gym, downstairs' },
  coworking: { src: coworking, alt: 'The coworking space with an ocean view', label: 'Ocean-view coworking' },
  talks: { src: talks, alt: 'A founder talk at Builders Node', label: 'Founder talks' },
  tennis: { src: tennis, alt: 'Pickleball and tennis courts in Próspera', label: 'Pickleball and tennis' },
  room: { src: room, alt: 'A studio with a sea view in Duna Tower', label: 'Your own studio' },
  meals: { src: meals, alt: 'A shared meal at Builders Node', label: 'Meal plan, optional' },
  eresidency: { src: eresidency, alt: 'Próspera E-Residency paperwork', label: 'Próspera E-Residency' },
  kickoff: { src: mon, alt: 'Kickoff dinner on a Monday', label: 'Mon · Kickoff dinner' },
  talk: { src: wed, alt: 'A founder talk on a Wednesday', label: 'Wed · Founder talk' },
  demo: { src: thu, alt: 'Demo night on a Thursday', label: 'Thu · Demo night' },
  sunset: { src: fri, alt: 'Sunset at the pool on a Friday', label: 'Fri · Sunset at the pool' },
  dive: { src: sat, alt: 'A dive trip on a Saturday', label: 'Sat · Dive trip' },
} satisfies Record<string, Photo>;

export const body = 'text-base md:text-lg font-light leading-relaxed';

/**
 * The page's sections ready for a layout: the "what is included" list is
 * dropped (the pricing card shows it), but a section's own paragraphs stay.
 */
export function sectionsOf(page: Landing): Section[] {
  return page.sections
    .map((s) => (s.list === INCLUDED ? { h: s.h, p: s.p } : s))
    .filter((s) => (s.p && s.p.length) || (s.list && s.list.length));
}

/** First sentence of a paragraph, and the rest. */
export function splitSentence(text: string): [string, string] {
  const m = text.match(/^(.+?[.!?])\s+(.*)$/s);
  return m ? [m[1], m[2]] : [text, ''];
}

export const pad2 = (n: number) => String(n).padStart(2, '0');

export function ApplyButton({ label = 'Apply', className = '' }: { label?: string; className?: string }) {
  return (
    <Link
      href="/apply"
      className={`${PILL} text-white ${className}`}
      style={{ backgroundColor: colors.accent, boxShadow: '0 10px 28px rgba(234, 84, 4, 0.35)' }}
    >
      {label}
    </Link>
  );
}

export function GhostButton({ href, label, light = false }: { href: string; label: string; light?: boolean }) {
  return (
    <Link
      href={href}
      className={`${PILL} border ${light ? 'text-white border-white/40 bg-white/5 backdrop-blur-sm hover:bg-white/10' : 'hover:bg-white'}`}
      style={light ? undefined : { borderColor: colors.border, color: colors.text }}
    >
      {label}
    </Link>
  );
}

export function Paras({ section, className = '', color = colors.muted }: { section: Section; className?: string; color?: string }) {
  return (
    <>
      {section.p?.map((para) => (
        <p key={para.slice(0, 40)} className={`${body} mt-0 mb-5 last:mb-0 ${className}`} style={{ color }}>
          {para}
        </p>
      ))}
    </>
  );
}

/** A section's list as plain rows with an orange dot. */
export function DotList({ items, light = false }: { items: string[]; light?: boolean }) {
  return (
    <ul className="mt-6 list-none p-0 m-0 border-t" style={{ borderColor: light ? 'hsl(0 0% 100% / 0.15)' : colors.border }}>
      {items.map((item) => (
        <li
          key={item}
          className="flex gap-4 border-b py-4 text-base font-light leading-relaxed"
          style={{ borderColor: light ? 'hsl(0 0% 100% / 0.15)' : colors.border }}
        >
          <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: colors.accent }} />
          {item}
        </li>
      ))}
    </ul>
  );
}

export function Img({ photo, className = '', eager = false }: { photo: Photo; className?: string; eager?: boolean }) {
  return (
    <img
      src={photo.src}
      alt={photo.alt}
      className={`object-cover ${className}`}
      {...(eager ? { fetchPriority: 'high' as const } : { loading: 'lazy' as const, decoding: 'async' as const })}
    />
  );
}

/** The homepage pricing card with a heading of the layout's choosing. */
export function Pricing({ label = 'Every stay includes', title = 'Everything for $999 a month', align = 'center' }: { label?: string; title?: ReactNode; align?: 'center' | 'left' }) {
  return (
    <>
      <section className={`px-8 md:px-12 pt-16 md:pt-24 ${align === 'center' ? 'text-center' : ''}`} aria-labelledby="included">
        <Marker label={label} />
        <h2 id="included" className={`${align === 'center' ? 'mx-auto' : ''} mt-6 ${H2} max-w-3xl`}>{title}</h2>
      </section>
      <div className="-mt-12 md:-mt-16">
        <CompanySections sections={['pricing']} />
      </div>
    </>
  );
}

type FaqProps = { page: Landing; variant?: 'split' | 'center' | 'dark' | 'numbered' };

/** The page's FAQ in one of a few looks. Answers are in the HTML either way. */
export function Faq({ page, variant = 'split' }: FaqProps) {
  const dark = variant === 'dark';
  const line = dark ? 'hsl(0 0% 100% / 0.15)' : colors.border;
  const items = (
    <div className="border-t" style={{ borderColor: line }}>
      {page.faq.map((item, i) => (
        <details key={item.q} className="group border-b py-6" style={{ borderColor: line }}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg md:text-xl font-light">
            <span className="flex gap-5">
              {variant === 'numbered' ? (
                <span className="text-xs tracking-[0.15em] pt-2" style={{ color: colors.muted }}>{pad2(i + 1)}</span>
              ) : null}
              {item.q}
            </span>
            <span aria-hidden="true" className="text-2xl transition-transform group-open:rotate-45" style={{ color: colors.accent }}>+</span>
          </summary>
          <p className={`${body} mt-4 mb-0 ${variant === 'numbered' ? 'pl-10' : ''}`} style={{ color: dark ? 'hsl(0 0% 100% / 0.62)' : colors.muted }}>
            {item.a}
          </p>
        </details>
      ))}
    </div>
  );
  const allLink = (
    <Link href="/faq" className="mt-6 inline-block text-sm font-medium underline underline-offset-4" style={{ color: dark ? colors.accent : colors.accentDark }}>
      All questions →
    </Link>
  );

  if (variant === 'center') {
    return (
      <section className="px-8 md:px-12 py-24 md:py-32" aria-labelledby="faq">
        <div className="mx-auto max-w-3xl">
          <div className="text-center mb-12">
            <Marker label="FAQ" />
            <h2 id="faq" className={`mt-6 ${H2}`}>Questions</h2>
          </div>
          {items}
          <div className="text-center">{allLink}</div>
        </div>
      </section>
    );
  }
  if (dark) {
    return (
      <section className="px-4 md:px-6 py-16" aria-labelledby="faq">
        <div className="rounded-3xl px-8 md:px-12 py-16 md:py-24 grid gap-10 lg:grid-cols-12 text-white" style={{ backgroundColor: 'hsl(24 14% 9%)' }}>
          <div className="lg:col-span-5">
            <Marker label="FAQ" light />
            <h2 id="faq" className={`mt-6 ${H2}`}>Questions</h2>
            {allLink}
          </div>
          <div className="lg:col-span-7">{items}</div>
        </div>
      </section>
    );
  }
  return (
    <section className="px-8 md:px-12 py-24 md:py-32 grid gap-10 lg:grid-cols-12" aria-labelledby="faq">
      <div className="lg:col-span-5">
        <Marker label="FAQ" />
        <h2 id="faq" className={`mt-6 ${H2}`}>{variant === 'numbered' ? 'Frequently asked questions' : 'Questions'}</h2>
        {allLink}
      </div>
      <div className="lg:col-span-7">{items}</div>
    </section>
  );
}

/** A slim gradient band with one line and the Apply button. */
export function CtaBand({ text }: { text: string }) {
  return (
    <section className="px-4 md:px-6 py-10">
      <div
        className="rounded-3xl px-8 md:px-12 py-12 md:py-16 flex flex-col md:flex-row md:items-center md:justify-between gap-8 text-white"
        style={{ background: 'linear-gradient(135deg, hsl(16 90% 38%), hsl(25 100% 50%))' }}
      >
        <p className="m-0 max-w-2xl text-3xl md:text-5xl font-light tracking-tight leading-[1.1]">{text}</p>
        <Link
          href="/apply"
          className={`${PILL} shrink-0 text-white`}
          style={{ backgroundColor: colors.text }}
        >
          Apply
        </Link>
      </div>
    </section>
  );
}
