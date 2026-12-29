import { CompanyPage, companyMetadata } from '../_components/CompanyPage';
import { AUDIENCE_LINKS } from '@/seo/links';

export const metadata = companyMetadata('life');

export default function Page() {
  return (
    <CompanyPage
      pageKey="life"
      sections={['week', 'gallery', 'intro']}
      links={[
        { label: 'Pricing', href: '/pricing' },
        { label: 'Location', href: '/location' },
        { label: 'About Builders Node', href: '/about' },
        ...AUDIENCE_LINKS.slice(0, 6),
      ]}
    />
  );
}
