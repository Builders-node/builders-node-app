import { CompanyPage, companyMetadata } from '../_components/CompanyPage';
import { COMPARE_LINKS, COUNTRY_LINKS, GLOSSARY_LINKS, GUIDE_LINKS } from '@/seo/links';

export const metadata = companyMetadata('location');

export default function Page() {
  return (
    <CompanyPage
      pageKey="location"
      sections={['location', 'mission']}
      links={[
        GUIDE_LINKS[2],
        GUIDE_LINKS[1],
        GLOSSARY_LINKS[1],
        ...COUNTRY_LINKS,
        ...COMPARE_LINKS.slice(0, 2),
      ]}
    />
  );
}
