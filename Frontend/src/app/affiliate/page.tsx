import { MarketingPage } from '../_components/MarketingPage';
import { JsonLd } from '../_components/JsonLd';
import { pageMetadata, structuredData } from '@/seo/site';

export const metadata = pageMetadata('affiliate');

export default function AffiliatePage() {
  return (
    <>
      <JsonLd data={structuredData('affiliate')} />
      <MarketingPage route="affiliate" />
    </>
  );
}
