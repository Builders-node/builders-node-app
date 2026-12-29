import { CompanyPage, companyMetadata } from '../_components/CompanyPage';
import { AUDIENCE_LINKS, COUNTRY_LINKS } from '@/seo/links';

export const metadata = companyMetadata('pricing');

export default function Page() {
  return (
    <CompanyPage
      pageKey="pricing"
      sections={['pricing', 'faq']}
      faq
      links={[
        { label: 'Apply', href: '/apply' },
        { label: 'Life at Builders Node', href: '/life' },
        { label: 'Location', href: '/location' },
        ...COUNTRY_LINKS.slice(0, 2),
        ...AUDIENCE_LINKS.slice(0, 4),
      ]}
    />
  );
}
