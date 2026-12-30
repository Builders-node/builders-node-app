'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const C = {
  bg: '#FAF8F1',
  text: '#26170F',
  muted: '#6F655D',
  line: 'rgba(38,23,15,0.18)',
  brown: '#3A2116',
  orange: '#EA5404',
};
const MONO = 'font-mono text-[10px] md:text-[11px] tracking-[0.14em] uppercase';

export type ScatterStat = { value: string; label: string };

/**
 * A statement with underlined words, then big numbers set on a diagonal,
 * each sitting on a hairline with a small label, around a glossy
 * orange-and-brown shape. The numbers count up and the shape turns slowly
 * as the block scrolls past. Everything is shown in full without
 * JavaScript or with reduced motion.
 */
export function ScatterStats({ statement, stats }: { statement: ReactNode; stats: ScatterStat[] }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      // Count each number up from zero, keeping its prefix and suffix.
      gsap.utils.toArray<HTMLElement>('[data-count]', root).forEach((el) => {
        const raw = el.dataset.count ?? '';
        const m = raw.match(/^(\D*)(\d+)(.*)$/);
        if (!m) return;
        const [, pre, num, post] = m;
        const obj = { n: 0 };
        gsap.to(obj, {
          n: Number(num),
          duration: 1.6,
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 85%', once: true },
          onUpdate: () => { el.textContent = `${pre}${Math.round(obj.n)}${post}`; },
        });
      });
      gsap.utils.toArray<HTMLElement>('[data-rule]', root).forEach((el) => {
        gsap.fromTo(el, { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
      });
      gsap.to('[data-shape]', {
        rotate: 28,
        yPercent: -12,
        ease: 'none',
        scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: 0.8 },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  // Positions on a diagonal: left, right, middle-left, then wrap.
  const place = ['md:col-start-1 md:col-span-4', 'md:col-start-9 md:col-span-4 md:mt-28', 'md:col-start-2 md:col-span-4 md:mt-4', 'md:col-start-9 md:col-span-4'];

  return (
    <section ref={ref} className="px-6 md:px-12 lg:px-16 py-20 md:py-28 overflow-hidden" style={{ backgroundColor: C.bg, color: C.text }}>
      <p className="m-0 max-w-xl text-3xl md:text-[2.6rem] font-normal tracking-[-0.03em] leading-[1.1]">{statement}</p>

      <div className="relative mt-14 md:mt-20">
        <GlossShape />
        <div className="relative grid gap-12 md:grid-cols-12 md:gap-y-20">
          {stats.map((s, i) => (
            <div key={s.label} className={place[i % place.length]}>
              <div className="relative pt-3">
                <span data-rule aria-hidden="true" className="absolute top-0 left-0 right-0 h-px" style={{ backgroundColor: C.line }} />
                <span className={`absolute top-3 right-0 ${MONO}`} style={{ color: C.muted }}>{s.label}</span>
                <p data-count={s.value} className="m-0 mt-2 text-6xl md:text-[5.5rem] font-normal tracking-[-0.045em] leading-none">{s.value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Two glossy rounded shapes, orange over brown, drawn with CSS. */
function GlossShape() {
  return (
    <div data-shape aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[220px] h-[260px] md:w-[300px] md:h-[340px] hidden sm:block">
      <span
        className="absolute left-0 top-0 w-[62%] h-[56%] rounded-[46%]"
        style={{ background: 'radial-gradient(circle at 30% 25%, #FFFFFF 0%, #F3D9C7 18%, #EA5404 55%, #3A2116 100%)', boxShadow: 'inset -10px -14px 30px rgba(38,23,15,0.45), inset 8px 10px 20px rgba(255,255,255,0.5)' }}
      />
      <span
        className="absolute right-0 bottom-0 w-[66%] h-[58%] rounded-[46%]"
        style={{ background: 'radial-gradient(circle at 35% 30%, #FFF4EC 0%, #EA5404 40%, #8A2C05 75%, #26170F 100%)', boxShadow: 'inset -12px -16px 34px rgba(38,23,15,0.5), inset 10px 12px 24px rgba(255,255,255,0.35)' }}
      />
      <span className="absolute left-[30%] top-[38%] w-[34%] h-[26%] rounded-full" style={{ background: 'rgba(250,248,241,0.55)', backdropFilter: 'blur(6px)' }} />
    </div>
  );
}
