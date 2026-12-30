"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { C } from "@/design/tokens";

gsap.registerPlugin(ScrollTrigger);

const textDark = C.text;
const textMuted = C.muted;
const accent = C.orange;

const DEFAULT_STATEMENT =
  "A coliving community where founders, builders and creators live in the same tower, work on their own projects, and share dinners, sport and weekends.";

/** Words that land in orange once the line has filled in. */
const DEFAULT_ACCENTS = ["founders,", "builders", "creators", "tower,", "weekends."];

type IntroProps = {
  /** The bracketed label above the line. */
  label?: string;
  text?: string;
  /** Words (as split on spaces, punctuation included) that finish in orange. */
  accents?: string[];
  /** Optional muted paragraph under the line. */
  note?: string;
  /** Hold the section still while the words fill in (wide screens only). */
  pin?: boolean;
  id?: string;
};

/**
 * The main landing's "What Builders Node is", set as a statement. On scroll
 * the words fill in one by one: from barely there to brown, with the key
 * words finishing in orange. The section holds still on wide screens while
 * that happens. Without JavaScript, or with reduced motion, the line is
 * simply shown in full.
 */
const IntroSection = ({
  label = "What Builders Node is",
  text = DEFAULT_STATEMENT,
  accents: accentList = DEFAULT_ACCENTS,
  note,
  pin: allowPin = true,
  id = "about",
}: IntroProps = {}) => {
  const ACCENTS = new Set(accentList);
  const sectionRef = useRef<HTMLElement>(null);
  const lineRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const line = lineRef.current;
    if (!section || !line) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const words = gsap.utils.toArray<HTMLElement>("[data-word]", line);
      const accents = words.filter((w) => w.dataset.accent === "1");
      const label = section.querySelectorAll("[data-label]");

      gsap.set(words, { opacity: 0.1, color: textMuted, filter: "blur(6px)", yPercent: 18 });
      gsap.set(label, { opacity: 0, y: 12 });

      const mm = gsap.matchMedia();
      const build = (pin: boolean) => {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: section,
            start: pin ? "top top" : "top 80%",
            end: pin ? "+=140%" : "bottom 40%",
            scrub: 0.6,
            pin,
            // The pin adds 140% of the viewport below this section. Measure it
            // first, so every trigger further down (the heading animations)
            // is placed after that space instead of firing early.
            refreshPriority: 1,
          },
        });
        tl.to(label, { opacity: 1, y: 0, duration: 0.6 })
          .to(
            words,
            { opacity: 1, color: textDark, filter: "blur(0px)", yPercent: 0, duration: 1, stagger: 0.18 },
            0.2,
          )
          .to(accents, { color: accent, duration: 0.8, stagger: 0.25 }, ">-0.4");
        // Triggers further down were created before this one; re-sort and
        // re-measure them now that the pin spacing exists.
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
        return () => tl.scrollTrigger?.kill();
      };
      mm.add("(min-width: 768px)", () => build(allowPin));
      mm.add("(max-width: 767px)", () => build(false));
    }, section);

    return () => ctx.revert();
  }, [allowPin]);

  return (
    <section
      ref={sectionRef}
      id={id}
      className={`${allowPin ? "py-24 md:py-0 md:min-h-screen" : "py-24 md:py-36"} px-8 md:px-12 flex flex-col items-center justify-center text-center`}
      style={{ backgroundColor: C.bg }}
    >
      <p data-label className="text-sm md:text-base" style={{ color: textMuted }}>
        ( {label} )
      </p>

      <p
        ref={lineRef}
        className="mt-8 md:mt-10 max-w-5xl text-3xl sm:text-4xl md:text-6xl font-normal tracking-tight leading-[1.12]"
        style={{ color: textDark }}
      >
        {text.split(" ").map((word, i) => (
          <span key={i}>
            {i > 0 ? " " : null}
            <span data-word data-accent={ACCENTS.has(word) ? "1" : undefined} className="inline-block will-change-transform">
              {word}
            </span>
          </span>
        ))}
      </p>

      {note ? (
        <p data-label className="mt-10 mb-0 max-w-2xl text-base md:text-lg font-light leading-relaxed" style={{ color: textMuted }}>
          {note}
        </p>
      ) : null}
    </section>
  );
};

export default IntroSection;
