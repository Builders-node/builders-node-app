import { SiteChrome } from './SiteChrome';
import { JsonLd } from './JsonLd';
import { crumbsFor, relatedFor } from './LandingPage';
import { R, RenewLinks } from './coliving/renew';
import { ColivingTemplate } from './coliving/template';
import { ColivingFromTemplate } from './coliving/from-template';
import { landingPath, type Landing } from '@/seo/landings';
import { contentPageData } from '@/seo/site';

/**
 * The "coliving for …" pages share ./coliving/template.tsx and the
 * "coliving from …" pages share ./coliving/from-template.tsx. The copy comes unchanged from seo/landings.ts.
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
        {page.kind === 'country' ? <ColivingFromTemplate page={page} /> : <ColivingTemplate page={page} />}
        <div style={{ backgroundColor: R.bg }}><RenewLinks links={relatedFor(page)} /></div>
      </main>
    </SiteChrome>
  );
}
