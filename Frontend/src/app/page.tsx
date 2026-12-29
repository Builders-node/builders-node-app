import { preload } from 'react-dom';
import { MarketingPage } from './_components/MarketingPage';
import { JsonLd } from './_components/JsonLd';
import { MAIN_FAQ } from '@/components/MainFaq';
import { pageMetadata, structuredData } from '@/seo/site';

export const metadata = pageMetadata('landing');

export default function HomePage() {
  // The hero poster is the largest thing in the first paint.
  preload('/media/hero-poster.jpg', { as: 'image', fetchPriority: 'high' });
  return (
    <>
      <JsonLd data={structuredData('landing', { faq: MAIN_FAQ })} />
      <MarketingPage route="landing" />
    </>
  );
}
