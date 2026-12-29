import Link from 'next/link';
import { SiteChrome } from '../_components/SiteChrome';
import { JsonLd } from '../_components/JsonLd';
import { LinkGrid } from '../_components/LandingPage';
import { colors } from '../blog/_components/format';
import { COMPANY_PAGES } from '@/seo/pages';
import { AUDIENCE_LINKS, GLOSSARY_LINKS, GUIDE_LINKS } from '@/seo/links';
import { contentPageData } from '@/seo/site';
import { DARK_PANEL, H2, Marker, PILL, PhotoHero, StatsStrip } from '../_components/landingKit';
import poolParty from '@/assets/gallery-1.jpg';
import dinner from '@/assets/life/community-dinner.webp';
import diving from '@/assets/life/diving.webp';

/**
 * /about has its own layout instead of reusing homepage sections: a split
 * hero with a photo, key numbers, a manifesto, principles on a dark panel,
 * who lives here (linking the audience pages), and where it is.
 */

const page = COMPANY_PAGES.about;

const PRINCIPLES = [
  {
    title: 'Live together, build separately',
    text: 'Everyone works on their own company or project. The tower is shared, the roadmap is yours.',
  },
  {
    title: 'No strings attached',
    text: 'No curriculum, no equity, nothing mandatory. Join workshops, founder sessions and trips when you want to.',
  },
  {
    title: 'A home, not a bunk',
    text: 'A private, fully furnished studio in Duna Tower with its own kitchen. Bring your clothes and your laptop.',
  },
  {
    title: 'Rules that let you move',
    text: 'Próspera lets you register a company in about 40 minutes, with taxes as low as 1%–5%.',
  },
];

const PEOPLE: { href: string; label: string; img: string }[] = [
  { href: '/coliving/startup-founders', label: 'Startup founders', img: '/coliving/founders.jpg' },
  { href: '/coliving/ai-founders', label: 'AI founders', img: '/coliving/ai.jpg' },
  { href: '/coliving/software-engineers', label: 'Software engineers', img: '/coliving/engineers.jpg' },
  { href: '/coliving/crypto-builders', label: 'Crypto builders', img: '/coliving/crypto.jpg' },
  { href: '/coliving/content-creators', label: 'Creators', img: '/coliving/creators.jpg' },
  { href: '/coliving/indie-hackers', label: 'Indie hackers', img: '/coliving/indie.jpg' },
  { href: '/coliving/digital-nomads', label: 'Digital nomads', img: '/coliving/nomads.jpg' },
];

const h2 = H2;
const pill = PILL;
const dark = DARK_PANEL;

export function AboutView() {
  return (
    <SiteChrome>
      <JsonLd
        data={contentPageData({
          path: page.path,
          title: page.title,
          description: page.description,
          crumbs: [{ name: page.crumb, path: page.path }],
        })}
      />
      <main>
        <PhotoHero
          image={poolParty}
          alt="Residents talking in the pool at Duna Tower"
          eyebrow="About us"
          title={page.h1}
          intro={page.intro}
          secondary={{ label: 'See pricing', href: '/pricing' }}
        />
        <StatsStrip />

        {/* Manifesto. */}
        <section className="px-8 md:px-12 py-24 md:py-32 grid gap-12 lg:grid-cols-12" aria-labelledby="why">
          <div className="lg:col-span-4">
            <Marker n="01" label="Why we exist" />
          </div>
          <div className="lg:col-span-8">
            <h2 id="why" className="text-3xl md:text-5xl font-light tracking-tight leading-[1.15]">
              Most founders build alone, in cities that make it expensive to try. We put them in one tower on a Caribbean
              island, <span style={{ color: colors.accentDark }}>next to people doing the same.</span>
            </h2>
            <p className="mt-10 max-w-2xl text-base md:text-lg font-light leading-relaxed" style={{ color: colors.muted }}>
              Builders Node isn’t a program or an accelerator. You get your own apartment, a coworking space with an ocean
              view, and dinners, sport and weekends with founders, engineers and creators who ship. What you build is up to you.
            </p>
          </div>
        </section>

        {/* Principles on a dark panel. */}
        <section className="px-4 md:px-6" aria-labelledby="believe">
          <div className="rounded-3xl px-8 md:px-12 py-20 md:py-28 text-white" style={{ backgroundColor: dark }}>
            <Marker n="02" label="What we believe" light />
            <h2 id="believe" className={`mt-6 ${h2} max-w-3xl`}>Four ideas behind the place</h2>
            <ol className="mt-16 grid gap-px sm:grid-cols-2 list-none p-0 rounded-2xl overflow-hidden" style={{ backgroundColor: 'hsl(0 0% 100% / 0.1)' }}>
              {PRINCIPLES.map((p, i) => (
                <li key={p.title} className="p-8 md:p-10" style={{ backgroundColor: dark }}>
                  <span className="text-xs tracking-[0.25em] font-semibold" style={{ color: colors.accent }}>0{i + 1}</span>
                  <h3 className="mt-6 text-2xl md:text-3xl font-light tracking-tight">{p.title}</h3>
                  <p className="mt-4 text-sm md:text-base font-light leading-relaxed" style={{ color: 'hsl(0 0% 100% / 0.7)' }}>{p.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Who lives here. */}
        <section className="py-24 md:py-32" aria-labelledby="who">
          <div className="px-8 md:px-12 flex flex-wrap items-end justify-between gap-6">
            <div>
              <Marker n="03" label="Who you’ll live with" />
              <h2 id="who" className={`mt-6 ${h2}`}>People building their own thing</h2>
            </div>
            <Link href="/coliving" className="text-sm font-medium underline underline-offset-4" style={{ color: colors.accentDark }}>
              All coliving guides →
            </Link>
          </div>
          <ul
            className="mt-12 flex gap-5 overflow-x-auto px-8 md:px-12 pb-4 list-none snap-x"
            style={{ scrollbarWidth: 'none' }}
            tabIndex={0}
            aria-label="Who lives at Builders Node"
          >
            {PEOPLE.map((p) => (
              <li key={p.href} className="shrink-0 w-[240px] md:w-[280px] snap-start">
                <Link href={p.href} className="group block relative overflow-hidden rounded-2xl" style={{ aspectRatio: '3 / 4' }}>
                  <img src={p.img} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                  <span className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.65), rgba(0,0,0,0) 55%)' }} />
                  <span className="absolute left-5 right-5 bottom-5 flex items-center justify-between text-white">
                    <span className="text-lg font-light tracking-tight">{p.label}</span>
                    <span aria-hidden="true">→</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Where. */}
        <section className="px-8 md:px-12 pb-24 md:pb-32 grid gap-12 lg:grid-cols-2 lg:items-center" aria-labelledby="where">
          <div className="grid grid-cols-2 gap-4">
            <img src={dinner} alt="A community dinner at Builders Node" loading="lazy" className="w-full h-[260px] md:h-[420px] object-cover rounded-2xl" />
            <img src={diving} alt="Diving on the reef off Roatán" loading="lazy" className="w-full h-[260px] md:h-[420px] object-cover rounded-2xl mt-10" />
          </div>
          <div>
            <Marker n="04" label="Where we are" />
            <h2 id="where" className={`mt-6 ${h2}`}>Duna Tower, Próspera, Roatán</h2>
            <p className="mt-8 max-w-xl text-base md:text-lg font-light leading-relaxed" style={{ color: colors.muted }}>
              Roatán is a 60 km island off the north coast of Honduras, on the Mesoamerican Barrier Reef. Próspera is a
              startup city on the island with its own rules for business, and Duna Tower is where we live and work.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link href="/location" className={`${pill} text-white`} style={{ backgroundColor: colors.text }}>
                The location
              </Link>
              <Link href="/life" className={`${pill} border hover:bg-white`} style={{ borderColor: colors.border, color: colors.text }}>
                A week here
              </Link>
            </div>
          </div>
        </section>

        <LinkGrid
          title="Keep exploring"
          links={[
            { label: 'Pricing', href: '/pricing' },
            { label: 'FAQ', href: '/faq' },
            { label: 'Contact', href: '/contact' },
            GUIDE_LINKS[0],
            GLOSSARY_LINKS[3],
            ...AUDIENCE_LINKS.slice(0, 4),
          ]}
        />
      </main>
    </SiteChrome>
  );
}
