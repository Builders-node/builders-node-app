import { SiteChrome } from './SiteChrome';
import { JsonLd } from './JsonLd';
import { LinkGrid, crumbsFor, relatedFor } from './LandingPage';
import { layoutFor } from './coliving/layouts';
import { landingPath, type Landing } from '@/seo/landings';
import { contentPageData } from '@/seo/site';

/**
 * The "coliving for …" and "coliving from …" pages. Each page gets its own
 * layout (see ./coliving/layouts.tsx) so they don't read as one template;
 * the copy comes unchanged from seo/landings.ts.
 */
export function ColivingLanding({ page }: { page: Landing }) {
  const Layout = layoutFor(page);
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
        <Layout page={page} />
        <LinkGrid title="Keep exploring" links={relatedFor(page)} />
      </main>
    </SiteChrome>
  );
}
