import { CompanyPage, companyMetadata } from '../_components/CompanyPage';
import { AUDIENCE_LINKS, GLOSSARY_LINKS, GUIDE_LINKS } from '@/seo/links';

export const metadata = companyMetadata('about');

export default function Page() {
  return (
    <CompanyPage
      pageKey="about"
      sections={['mission', 'gallery', 'tweets']}
      links={[
        { label: 'Pricing', href: '/pricing' },
        { label: 'Life at Builders Node', href: '/life' },
        { label: 'Location', href: '/location' },
        GUIDE_LINKS[0],
        GLOSSARY_LINKS[3],
        ...AUDIENCE_LINKS.slice(0, 4),
      ]}
    />
  );
}
