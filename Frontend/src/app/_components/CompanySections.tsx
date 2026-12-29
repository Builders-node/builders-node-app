'use client';

import IntroSection from '@/components/IntroSection';
import GallerySection from '@/components/GallerySection';
import PricingSection from '@/components/PricingSection';
import WeekSection from '@/components/WeekSection';
import WhereYouLiveSection from '@/components/WhereYouLiveSection';
import MissionSection from '@/components/MissionSection';
import TwitterSection from '@/components/TwitterSection';
import FAQSection from '@/components/FAQSection';
import { MAIN_FAQ } from '@/components/MainFaq';
import { MAIN_GALLERY_ITEMS } from '@/components/MainGalleryItems';

// The same settings as on the homepage (views/Landing.tsx).
const MAIN_HIDDEN_TWEETS = ['@anna9vakh', '@techno0ptimist', '@erickbrimen', '@aubreydegrey', '@ThatMrE'];
const MAIN_GOVERNANCE_TEXT = {
  'Start your business faster':
    "Register and launch your business in as little as 40 minutes using Próspera's regulatory sandbox.",
  'Low, competitive taxes': 'A simplified tax system with rates as low as 1%–5% and minimal reporting.',
  'A community that builds': 'Startups in Prospera have raised over $50 million.',
};

export type SectionKey = 'intro' | 'gallery' | 'pricing' | 'week' | 'location' | 'mission' | 'tweets' | 'faq';

/** Homepage sections, by name, for the company pages. */
export function CompanySections({ sections }: { sections: SectionKey[] }) {
  return (
    <>
      {sections.map((key) => {
        switch (key) {
          case 'intro':
            return <IntroSection key={key} />;
          case 'gallery':
            return <GallerySection key={key} items={MAIN_GALLERY_ITEMS} />;
          case 'pricing':
            return <PricingSection key={key} />;
          case 'week':
            return <WeekSection key={key} />;
          case 'location':
            return <WhereYouLiveSection key={key} />;
          case 'mission':
            return (
              <MissionSection
                key={key}
                showCommunity={false}
                showStartups={false}
                governanceText={MAIN_GOVERNANCE_TEXT}
                hideGovernance={['Flexible regulatory framework']}
                governanceCardHeight={420}
              />
            );
          case 'tweets':
            return <TwitterSection key={key} hide={MAIN_HIDDEN_TWEETS} />;
          case 'faq':
            return <FAQSection key={key} items={MAIN_FAQ} />;
        }
      })}
    </>
  );
}
