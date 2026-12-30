'use client';

import { useEffect, useState } from 'react';
import { colors } from './format';

type Heading = { id: string; text: string };

/** "On this page", highlighting the section being read. */
export function TableOfContents({ headings }: { headings: Heading[] }) {
  const [active, setActive] = useState<string | null>(headings[0]?.id ?? null);

  useEffect(() => {
    const elements = headings
      .map((heading) => document.getElementById(heading.id))
      .filter((el): el is HTMLElement => Boolean(el));
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      // A heading counts as "current" once it reaches the top third of the screen.
      { rootMargin: '-90px 0px -65% 0px' },
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [headings]);

  return (
    <nav aria-label="On this page">
      <p className="text-[11px] font-mono tracking-[0.14em] uppercase font-normal mb-4" style={{ color: colors.muted }}>
        On this page
      </p>
      <ol className="list-none p-0 m-0 space-y-1 border-l" style={{ borderColor: colors.border }}>
        {headings.map((heading) => {
          const isActive = heading.id === active;
          return (
            <li key={heading.id}>
              <a
                href={`#${heading.id}`}
                className="block -ml-px border-l-2 py-1.5 pl-4 text-sm leading-snug transition-colors"
                style={{
                  borderColor: isActive ? colors.accent : 'transparent',
                  color: isActive ? colors.text : colors.muted,
                  fontWeight: isActive ? 500 : 400,
                }}
              >
                {heading.text}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
