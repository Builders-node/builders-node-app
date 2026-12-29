import type { Metadata } from 'next';
import { HubPage } from '../_components/HubPage';
import { HUB_PAGES, landingsOf } from '@/seo/landings';
import { AUDIENCE_LINKS, GUIDE_LINKS } from '@/seo/links';
import { contentPageMetadata } from '@/seo/site';

const hub = HUB_PAGES.glossary;

export const metadata: Metadata = contentPageMetadata({ path: hub.path, title: hub.title, description: hub.description });

export default function Page() {
  return (
    <HubPage
      path={hub.path}
      title={hub.title}
      h1={hub.h1}
      description={hub.description}
      groups={[{ title: 'Terms', pages: landingsOf('glossary') }]}
      more={[...GUIDE_LINKS, ...AUDIENCE_LINKS.slice(0, 6)]}
    />
  );
}
