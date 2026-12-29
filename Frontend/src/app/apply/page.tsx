import { MarketingPage } from '../_components/MarketingPage';
import { JsonLd } from '../_components/JsonLd';
import { pageMetadata, structuredData } from '@/seo/site';

export const metadata = pageMetadata('apply');

export default function ApplyPage() {
  return (
    <>
      <JsonLd data={structuredData('apply')} />
      <MarketingPage route="apply" />
    </>
  );
}
