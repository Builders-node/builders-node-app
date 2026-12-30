import type { ReactNode } from 'react';
import type { Section } from '@/seo/landings';
import { Img, type Photo } from './kit';
import { Btn, H2, Label, PAD, R, Rows, Text } from './renew';
import { C } from '@/design/tokens';

/**
 * Pieces in the second reference style (bright colour card beside a photo,
 * a big statement line, photos cut into soft shapes). They sit on the
 * Renew palette and fonts so both styles read as one site.
 */

export const SUN = C.sun;

/** A rounded triangle, drawn soft and see-through over the hero photo. */
function SoftShape() {
  return (
    <svg aria-hidden="true" viewBox="0 0 200 180" className="absolute left-1/2 top-1/2 w-[78%] max-w-[560px] -translate-x-1/2 -translate-y-[46%]">
      <path
        d="M100 14c9 0 17 5 22 13l66 115c10 18-3 38-22 38H34c-19 0-32-20-22-38L78 27c5-8 13-13 22-13z"
        fill="rgba(255,255,255,0.22)"
        stroke="rgba(255,255,255,0.35)"
        strokeWidth="1"
      />
    </svg>
  );
}

export function CardHero({ eyebrow, title, intro, photo, actions }: { eyebrow: string; title: string; intro: string; photo: Photo; actions: ReactNode }) {
  return (
    <header className={`${PAD} pt-6 pb-4 grid gap-4 lg:grid-cols-12`}>
      <div className="lg:col-span-5 rounded-[16px] p-8 md:p-10 flex flex-col justify-between min-h-[420px] lg:min-h-[78vh]" style={{ backgroundColor: SUN, color: R.text }}>
        <div>
          <Label color={R.text}>{eyebrow}</Label>
          <h1 className="mt-6 mb-0 text-5xl sm:text-6xl md:text-[4.4rem] font-semibold tracking-[-0.045em] leading-[0.98]">{title}</h1>
        </div>
        <div className="mt-10">
          <p className="m-0 max-w-sm text-[15px] leading-relaxed">{intro}</p>
          <div className="mt-6 flex flex-wrap gap-3">{actions}</div>
        </div>
      </div>
      <div className="lg:col-span-7 relative rounded-[16px] overflow-hidden min-h-[360px] lg:min-h-[78vh]" style={{ backgroundColor: '#E58A2E' }}>
        <Img photo={photo} eager className="absolute inset-0 w-full h-full" />
        <span aria-hidden="true" className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(229,138,46,0.10), rgba(229,138,46,0.35))' }} />
        <SoftShape />
      </div>
    </header>
  );
}

/** One big sentence, set large across the page. */
export function Statement({ children }: { children: ReactNode }) {
  return (
    <section className={`${PAD} py-20 md:py-28`}>
      <p className="m-0 max-w-5xl text-3xl md:text-[3.1rem] font-normal tracking-[-0.03em] leading-[1.12]">{children}</p>
    </section>
  );
}

const CLIPS = [
  // hexagon with soft corners
  'polygon(25% 4%, 75% 4%, 100% 50%, 75% 96%, 25% 96%, 0% 50%)',
  'circle(50% at 50% 50%)',
  // eight-point star
  'polygon(50% 0%, 63% 18%, 85% 15%, 82% 37%, 100% 50%, 82% 63%, 85% 85%, 63% 82%, 50% 100%, 37% 82%, 15% 85%, 18% 63%, 0% 50%, 18% 37%, 15% 15%, 37% 18%)',
];

/** Three photos cut into a hexagon, a circle and a star. */
export function ShapedPhotos({ photos }: { photos: Photo[] }) {
  return (
    <div className="grid grid-cols-3 gap-4 md:gap-8 items-center">
      {photos.slice(0, 3).map((p, i) => (
        <div key={p.src + i} className={i === 1 ? 'md:translate-y-8' : ''} style={{ clipPath: CLIPS[i] }}>
          <Img photo={p} className="w-full aspect-square block" />
        </div>
      ))}
    </div>
  );
}

/** A section: big heading and text on the left, shaped photos on the right. */
export function ShapedSection({ label, section, photos }: { label: string; section: Section; photos: Photo[] }) {
  return (
    <section className={`${PAD} pb-20 md:pb-28 grid gap-12 lg:grid-cols-12 items-center`}>
      <div className="lg:col-span-5">
        <Label>{label}</Label>
        <h2 className={`mt-4 mb-6 ${H2} !font-semibold !tracking-[-0.04em]`}>{section.h}</h2>
        <Text section={section} />
        {section.list ? <Rows items={section.list} /> : null}
        <div className="mt-8"><Btn>Apply</Btn></div>
      </div>
      <div className="lg:col-span-7">
        <ShapedPhotos photos={photos} />
      </div>
    </section>
  );
}
