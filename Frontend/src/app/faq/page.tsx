import { CompanyPage, companyMetadata } from '../_components/CompanyPage';
import { GUIDE_LINKS } from '@/seo/links';

export const metadata = companyMetadata('faq');

export default function Page() {
  return (
    <CompanyPage
      pageKey="faq"
      sections={['faq']}
      faq
      links={[
        { label: 'Pricing', href: '/pricing' },
        { label: 'Location', href: '/location' },
        { label: 'Contact', href: '/contact' },
        { label: 'Apply', href: '/apply' },
        ...GUIDE_LINKS,
      ]}
    />
  );
}
