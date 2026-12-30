import { inAppClick, useAccountNav, useApplyNav } from "@/lib/applyNav";
import { Mail, ArrowUpRight } from "lucide-react";
import logo from "@/assets/logo.svg";
import { OPEN_CONSENT_EVENT } from "@/app/_components/ConsentBanner";
import { AUDIENCE_LINKS, COMPARE_LINKS, COUNTRY_LINKS, GLOSSARY_LINKS, GUIDE_LINKS, HUBS, type SiteLink } from "@/seo/links";

const textWhite = "hsl(0 0% 100%)";
/** The hero card yellow, reused for the closing panel and the wordmark. */
const SUN = "#E9D83E";
const textWhiteMuted = "hsl(0 0% 100% / 0.6)";
const borderWhite = "hsl(0 0% 100% / 0.2)";

/** Opens a WhatsApp chat with the team (+380 93 492 1005). */
const WHATSAPP_URL = "https://wa.me/380934921005";
const CONTACT_EMAIL = "hello@buildersnode.com";

const socialLinks = [
  { label: "X / Twitter", href: "#" },
  { label: "Instagram", href: "https://instagram.com/buildersnode" },
  { label: "Discord", href: "https://discord.gg/Aa4jqe4dth" },
];

type FooterProps = {
  /** `false` on pages without an events section, so the link isn't dead. */
  showEvents?: boolean;
  /**
   * The site's closing ask: "Come build with us." with Apply, WhatsApp and
   * the contact address (default). `false` shows the shorter "Let's talk".
   */
  comeBuild?: boolean;
  /** The columns of guide, comparison and glossary links. Off on the CA site,
   * whose host doesn't serve those pages. */
  seoLinks?: boolean;
};

function FooterColumn({ title, links }: { title: string; links: SiteLink[] }) {
  return (
    <div>
      <h4 className="text-[11px] tracking-normal mb-4" style={{ color: textWhiteMuted }}>
        {title}
      </h4>
      <ul className="space-y-3 list-none p-0 m-0">
        {links.map((link) => (
          <li key={link.href}>
            <a href={link.href} className="block text-sm hover:opacity-70 transition-opacity" style={{ color: textWhite }}>
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

const Footer = ({ showEvents = true, comeBuild = true, seoLinks = true }: FooterProps = {}) => {
  const openApply = useApplyNav();
  const { openAffiliate, affiliateHref = "/affiliate" } = useAccountNav();

  return (
    <>
    {comeBuild ? (
      <section
        aria-labelledby="come-build"
        className="relative overflow-hidden px-8 md:px-12 py-28 md:py-40 flex flex-col items-center text-center"
        style={{
          backgroundColor: SUN,
          color: "#26170F",
          backgroundImage: "radial-gradient(rgba(58,33,22,0.14) 1.2px, transparent 1.2px)",
          backgroundSize: "26px 26px",
        }}
      >
        <span className="rounded-md px-3 py-1.5 text-[12px]" style={{ backgroundColor: "#3A2116", color: SUN }}>
          Get in touch
        </span>
        <h2
          id="come-build"
          className="mt-7 text-5xl md:text-7xl font-normal tracking-[-0.035em] leading-[1.02] [text-wrap:balance]"
        >
          Come build with us.
        </h2>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={openApply}
            className="text-sm font-normal rounded-md px-7 py-3.5 transition-transform duration-300 hover:scale-105 cursor-pointer border-none"
            style={{ backgroundColor: "#EA5404", color: textWhite }}
          >
            Apply
          </button>
          {WHATSAPP_URL ? (
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-normal rounded-md px-7 py-3.5 border transition-colors duration-300 hover:bg-[#3A2116] hover:text-[#E9D83E]"
              style={{ borderColor: "#3A2116" }}
            >
              Chat on WhatsApp
            </a>
          ) : null}
        </div>
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="inline-block mt-8 text-sm border-b pb-0.5 transition-opacity hover:opacity-70"
          style={{ borderColor: "#3A2116" }}
        >
          {CONTACT_EMAIL}
        </a>
      </section>
    ) : null}
    <footer
      id="contact"
      className="px-8 md:px-12 pt-20 pb-10"
      style={{ background: "#3A2116" }}
    >
      <div>
        {/* "Come build with us." sits in its own yellow panel above the footer. */}
        {comeBuild ? null : (
        <div className="mb-20">
          <button
            onClick={openApply}
            className="group flex items-end justify-between w-full text-left"
          >
            <h2
              className="text-5xl md:text-7xl lg:text-8xl font-normal tracking-[-0.025em] leading-[1] group-hover:opacity-70 transition-opacity"
              style={{ color: textWhite }}
            >
              Let's talk
            </h2>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-xs tracking-normal" style={{ color: textWhiteMuted }}>
                Apply now
              </span>
              <div
                className="w-10 h-10 rounded-full border flex items-center justify-center group-hover:scale-110 transition-transform"
                style={{ borderColor: borderWhite, color: textWhite }}
              >
                <Mail className="w-4 h-4" />
              </div>
            </div>
          </button>
        </div>
        )}

        {/* Footer columns: the brand, then every content page, grouped, so
            each page on the site is one link from any other. */}
        <div className="grid gap-12 mb-16 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
          <div className="sm:col-span-2 md:col-span-3 lg:col-span-1">
            <h3 className="mb-4" aria-label="Builders Node">
              <img loading="lazy" decoding="async"
                src={logo}
                alt="Builders Node"
                className="h-7 w-auto"
                style={{ filter: "brightness(0) invert(1)" }}
              />
            </h3>
            <p className="text-sm leading-relaxed" style={{ color: textWhiteMuted }}>
              Build your life in the Caribbean.
              <br />
              A startup society for builders, creators, and visionaries.
            </p>
          </div>

          {seoLinks ? (
            <>
              <FooterColumn title="Coliving for" links={[...AUDIENCE_LINKS, HUBS.coliving]} />
              <FooterColumn title="Coliving from" links={COUNTRY_LINKS} />
              <FooterColumn title="Compare" links={[...COMPARE_LINKS, HUBS.compare]} />
              <FooterColumn title="Resources" links={[HUBS.blog, ...GUIDE_LINKS, HUBS.glossary, ...GLOSSARY_LINKS.filter((link) => link.href !== "/glossary/prospera").slice(0, 4)]} />
            </>
          ) : null}

          <div>
            <h4 className="text-[11px] tracking-normal mb-4" style={{ color: textWhiteMuted }}>
              Builders Node
            </h4>
            <div className="space-y-3">
              {[
                // From the root, so they work from the blog and /affiliate too.
                { label: "Home", href: "/#home" },
                ...(seoLinks
                  ? [
                      { label: "About", href: "/about" },
                      { label: "Pricing", href: "/pricing" },
                      { label: "Life at Builders Node", href: "/life" },
                      { label: "Location", href: "/location" },
                      { label: "FAQ", href: "/faq" },
                      { label: "Contact", href: "/contact" },
                    ]
                  : [{ label: "About", href: "/#about" }]),
                ...(showEvents ? [{ label: "Events", href: "/#events" }] : []),
                { label: "Apply", href: "/apply" },
                ...(seoLinks ? [] : [{ label: "Blog", href: "/blog" }]),
              ].map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="block text-sm hover:opacity-70 transition-opacity"
                  style={{ color: textWhite }}
                >
                  {link.label}
                </a>
              ))}
              {/* A real link for crawlers and new tabs; a plain click stays
                  in-app rather than reloading the bundle. */}
              <a
                href={affiliateHref}
                onClick={inAppClick(openAffiliate)}
                className="block text-sm hover:opacity-70 transition-opacity text-left"
                style={{ color: textWhite }}
              >
                Affiliate programme
              </a>
              {[
                { label: "Privacy Policy", href: "/privacy.html" },
                { label: "Terms of Service", href: "/terms.html" },
              ].map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="block text-sm hover:opacity-70 transition-opacity"
                  style={{ color: textWhite }}
                >
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
                className="block text-sm hover:opacity-70 transition-opacity text-left p-0 m-0 bg-transparent border-0 cursor-pointer"
                style={{ color: textWhite }}
              >
                Cookie settings
              </button>
            </div>

            <h4 className="text-[11px] tracking-normal mt-10 mb-4" style={{ color: textWhiteMuted }}>
              Social
            </h4>
            <div className="space-y-3">
              {socialLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  {...(link.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group/link flex items-center gap-2 text-sm hover:opacity-70 transition-opacity"
                  style={{ color: textWhite }}
                >
                  {link.label}
                  <ArrowUpRight className="w-3 h-3 opacity-0 group-hover/link:opacity-100 transition-opacity" style={{ color: textWhiteMuted }} />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom: a big wordmark, then the small print. */}
        <div className="h-px w-full" style={{ backgroundColor: borderWhite }} />
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 pt-10">
          <p
            aria-hidden="true"
            className="font-normal tracking-[-0.05em] leading-[0.85] text-[12vw] md:text-[10vw] whitespace-nowrap"
            style={{ color: SUN }}
          >
            ©Builders Node
          </p>
          <div className="flex md:flex-col gap-4 md:gap-1 md:items-end md:pb-3 text-xs" style={{ color: textWhiteMuted }}>
            <span>Roatán, Honduras</span>
            <span>© {new Date().getFullYear()} Builders Node. All rights reserved.</span>
          </div>
        </div>
      </div>
    </footer>
  </>
  );
};

export default Footer;
