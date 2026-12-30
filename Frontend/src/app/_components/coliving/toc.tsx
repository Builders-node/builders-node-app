'use client';

import { useEffect, useState } from 'react';

const MONO = 'font-mono text-[10px] md:text-[11px] tracking-[0.14em] uppercase';
const TEXT = '#26170F';
const MUTED = '#6F655D';
const LINE = 'rgba(38,23,15,0.12)';
const ORANGE = '#EA5404';

/**
 * The guide's table of contents. The item for the section being read is
 * marked as you scroll (the last section whose top has passed a line a third
 * of the way down the screen), and a click scrolls there smoothly.
 */
export function Toc({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const update = () => {
      const line = window.innerHeight * 0.35;
      let current = items[0]?.id;
      for (const { id } of items) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      // At the very bottom of the page, the last section counts as read.
      setActive(current);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [items]);

  return (
    <ol className="mt-10 list-none p-0 m-0">
      {items.map(({ id, label }) => {
        const on = id === active;
        return (
          <li key={id} className="border-b" style={{ borderColor: LINE }}>
            <a
              href={`#${id}`}
              aria-current={on ? 'location' : undefined}
              onClick={(e) => {
                const el = document.getElementById(id);
                if (!el) return;
                e.preventDefault();
                window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 110, behavior: 'smooth' });
                history.replaceState(null, '', `#${id}`);
              }}
              className={`flex items-center gap-3 py-2.5 ${MONO} transition-colors duration-300 hover:opacity-70`}
              style={{ color: on ? TEXT : MUTED }}
            >
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 shrink-0 rounded-[1px] transition-all duration-300"
                style={{ backgroundColor: on ? ORANGE : 'transparent', transform: on ? 'scale(1)' : 'scale(0)' }}
              />
              {label}
            </a>
          </li>
        );
      })}
    </ol>
  );
}
