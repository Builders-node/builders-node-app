import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { SiteChrome } from './SiteChrome';
import { JsonLd } from './JsonLd';
import { ApplyBand, Breadcrumbs, LinkGrid } from './LandingPage';
import { CompanySections, type SectionKey } from './CompanySections';
import { colors } from '../blog/_components/format';
import { COMPANY_PAGES, type CompanyPageKey } from '@/seo/pages';
import type { SiteLink } from '@/seo/links';
import { contentPageData, contentPageMetadata } from '@/seo/site';
import { MAIN_FAQ } from '@/components/MainFaq';

export function companyMetadata(key: CompanyPageKey): Metadata {
  const page = COMPANY_PAGES[key];
  return contentPageMetadata({ path: page.path, title: page.title, description: page.description });
}

/** A company page: its own heading, then homepage sections, then links onward. */
export function CompanyPage({
  pageKey,
  sections = [],
  children,
  links,
  faq = false,
}: {
  pageKey: CompanyPageKey;
  sections?: SectionKey[];
  children?: ReactNode;
  links: SiteLink[];
  /** Mark the page up as an FAQPage. */
  faq?: boolean;
}) {
  const page = COMPANY_PAGES[pageKey];
  return (
    <SiteChrome>
      <JsonLd
        data={contentPageData({
          path: page.path,
          title: page.title,
          description: page.description,
          crumbs: [{ name: page.crumb, path: page.path }],
          faq: faq ? MAIN_FAQ : undefined,
        })}
      />
      <main>
        <header className="px-6 sm:px-10 md:px-12 pt-10 md:pt-14 pb-4">
          <Breadcrumbs trail={[{ name: page.crumb, path: page.path }]} />
          <h1 className="mt-8 text-5xl md:text-7xl font-light tracking-tight leading-[1.02]">{page.h1}</h1>
          <p className="mt-6 text-lg md:text-xl font-light leading-relaxed max-w-3xl" style={{ color: colors.muted }}>{page.intro}</p>
        </header>
        <CompanySections sections={sections} />
        {children}
        <LinkGrid title="Keep exploring" links={links} />
        <ApplyBand />
      </main>
    </SiteChrome>
  );
}
