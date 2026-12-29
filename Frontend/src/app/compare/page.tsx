import type { Metadata } from 'next';
import { HubPage } from '../_components/HubPage';
import { HUB_PAGES, landingsOf } from '@/seo/landings';
import { AUDIENCE_LINKS, COUNTRY_LINKS, GUIDE_LINKS } from '@/seo/links';
import { contentPageMetadata } from '@/seo/site';

const hub = HUB_PAGES.compare;

export const metadata: Metadata = contentPageMetadata({ path: hub.path, title: hub.title, description: hub.description });

export default function Page() {
  return (
    <HubPage
      path={hub.path}
      title={hub.title}
      h1={hub.h1}
      description={hub.description}
      groups={[{ title: 'Roatán compared with', pages: landingsOf('compare') }]}
      more={[...COUNTRY_LINKS, ...AUDIENCE_LINKS.slice(0, 3), GUIDE_LINKS[2]]}
    />
  );
}
