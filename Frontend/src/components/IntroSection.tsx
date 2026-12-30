"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const textDark = "hsl(22 43% 10%)";
const textMuted = "hsl(27 9% 40%)";
const accent = "#EA5404";

const STATEMENT =
  "A coliving community where founders, builders and creators live in the same tower, work on their own projects, and share dinners, sport and weekends.";

/** Words that land in orange once the line has filled in. */
const ACCENTS = new Set(["founders,", "builders", "creators", "tower,", "weekends."]);

/**
 * The main landing's "What Builders Node is", set as a statement. On scroll
 * the words fill in one by one: from barely there to brown, with the key
 * words finishing in orange. The section holds still on wide screens while
 * that happens. Without JavaScript, or with reduced motion, the line is
 * simply shown in full.
 */
const IntroSection = () => {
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
      const label = section.querySelector("[data-label]");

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
          },
        });
        tl.to(label, { opacity: 1, y: 0, duration: 0.6 })
          .to(
            words,
            { opacity: 1, color: textDark, filter: "blur(0px)", yPercent: 0, duration: 1, stagger: 0.18 },
            0.2,
          )
          .to(accents, { color: accent, duration: 0.8, stagger: 0.25 }, ">-0.4");
        return () => tl.scrollTrigger?.kill();
      };
      mm.add("(min-width: 768px)", () => build(true));
      mm.add("(max-width: 767px)", () => build(false));
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="py-24 md:py-0 md:min-h-screen px-8 md:px-12 flex flex-col items-center justify-center text-center"
      style={{ backgroundColor: "hsl(48 47% 96%)" }}
    >
      <p data-label className="text-sm md:text-base" style={{ color: textMuted }}>
        ( What Builders Node is )
      </p>

      <p
        ref={lineRef}
        className="mt-8 md:mt-10 max-w-5xl text-3xl sm:text-4xl md:text-6xl font-normal tracking-tight leading-[1.12]"
        style={{ color: textDark }}
      >
        {STATEMENT.split(" ").map((word, i) => (
          <span key={i}>
            {i > 0 ? " " : null}
            <span data-word data-accent={ACCENTS.has(word) ? "1" : undefined} className="inline-block will-change-transform">
              {word}
            </span>
          </span>
        ))}
      </p>
    </section>
  );
};

export default IntroSection;
