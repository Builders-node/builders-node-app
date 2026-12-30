import { useGsapTitle } from "@/hooks/useGsapTitle";
import { HeroVideo } from "@/components/HeroVideo";
import { useApplyNav } from "@/lib/applyNav";
import { Button } from "@/design/ui";

const HeroSection = () => {
  const openApply = useApplyNav();
  const titleRef = useGsapTitle<HTMLHeadingElement>();

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      <HeroVideo />

      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black/50" />

      {/* Main content — centered */}
      <div className="relative z-10 w-full px-6 md:px-12 flex flex-col items-center text-center gap-6">
        <h1 ref={titleRef} className="text-4xl sm:text-5xl md:text-6xl lg:text-[5.5rem] font-normal leading-[1.02] text-white max-w-6xl tracking-[-0.035em]">
          Coliving in Próspera
        </h1>
        <p className="text-base md:text-lg text-white/70 max-w-xl leading-relaxed">
          Join the founders' community on the Caribbean island only for $999/month
        </p>
        {/* Apply is the ask, filled; the guide sits beside it as an outline
            for the visitor who wants to read first. It scrolls to the guide
            form just below the hero. */}
        <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
          <Button onClick={openApply} size="lg">
            Apply now
          </Button>
          <Button
            variant="onDark"
            size="lg"
            onClick={() =>
              document.querySelector<HTMLElement>("[data-guide-cta]")?.scrollIntoView({ behavior: "smooth", block: "start" })
            }
          >
            Get guide
          </Button>
        </div>
      </div>
    </section>
  );
};
export default HeroSection;
