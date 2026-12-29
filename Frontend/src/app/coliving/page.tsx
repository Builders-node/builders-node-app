import type { Metadata } from 'next';
import { HubPage } from '../_components/HubPage';
import { HUB_PAGES, landingsOf } from '@/seo/landings';
import { COMPARE_LINKS, GLOSSARY_LINKS, GUIDE_LINKS } from '@/seo/links';
import { contentPageMetadata } from '@/seo/site';

const hub = HUB_PAGES.coliving;

export const metadata: Metadata = contentPageMetadata({ path: hub.path, title: hub.title, description: hub.description });

export default function Page() {
  return (
    <HubPage
      path={hub.path}
      title={hub.title}
      h1={hub.h1}
      description={hub.description}
      groups={[{ title: 'Who it is for', pages: landingsOf('audience') }, { title: 'Getting here from your country', pages: landingsOf('country') }]}
      more={[...GUIDE_LINKS, ...COMPARE_LINKS.slice(0, 3), ...GLOSSARY_LINKS.slice(0, 3)]}
    />
  );
}
