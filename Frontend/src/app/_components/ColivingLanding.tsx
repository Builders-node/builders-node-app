import { SiteChrome } from './SiteChrome';
import { JsonLd } from './JsonLd';
import { LinkGrid, crumbsFor, relatedFor } from './LandingPage';
import { ColivingTemplate } from './coliving/template';
import { landingPath, type Landing } from '@/seo/landings';
import { contentPageData } from '@/seo/site';

/**
 * The "coliving for …" and "coliving from …" pages, all on one template
 * (./coliving/template.tsx). The copy comes unchanged from seo/landings.ts.
 */
export function ColivingLanding({ page }: { page: Landing }) {
  return (
    <SiteChrome>
      <JsonLd
        data={contentPageData({
          path: landingPath(page),
          title: page.title,
          description: page.description,
          image: page.cover,
          crumbs: crumbsFor(page),
          faq: page.faq,
        })}
      />
      <main>
        <ColivingTemplate page={page} />
        <LinkGrid title="Keep exploring" links={relatedFor(page)} />
      </main>
    </SiteChrome>
  );
}
