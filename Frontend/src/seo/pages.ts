/**
 * The company pages that used to be anchors on the homepage: each its own URL,
 * title and description. The sections on them are the homepage's own, so the
 * copy stays the same.
 */
export type CompanyPageKey = 'about' | 'pricing' | 'life' | 'location' | 'faq' | 'contact';

export type CompanyPage = {
  path: string;
  title: string;
  description: string;
  h1: string;
  /** Breadcrumb label. */
  crumb: string;
  intro: string;
};

export const COMPANY_PAGES: Record<CompanyPageKey, CompanyPage> = {
  about: {
    path: '/about',
    title: 'About Builders Node: a Coliving Community and Startup Society in Próspera',
    description:
      'Builders Node is a coliving community in Próspera, Roatán, where founders, builders and creators live in the same tower, work on their own projects, and share dinners, sport and weekends.',
    h1: 'About Builders Node',
    crumb: 'About',
    intro:
      'A coliving community where founders, builders and creators live in the same tower, work on their own projects, and share dinners, sport and weekends.',
  },
  pricing: {
    path: '/pricing',
    title: 'Pricing: Founder Coliving in Próspera for $999/month',
    description:
      'Coliving at Builders Node costs $999/month: a private apartment in Duna Tower, coworking, pool, gym, sauna and the community. Stays of 1+ month, with optional meals and company setup.',
    h1: 'Pricing',
    crumb: 'Pricing',
    intro: 'One plan: your own apartment, coworking, pool, gym, sauna and the community for $999/month. Stays of one month or longer.',
  },
  life: {
    path: '/life',
    title: 'Life at Builders Node: a Week of Coliving in Próspera, Roatán',
    description:
      'What a week at Builders Node looks like: deep work in an ocean-view coworking space, founder sessions, sport, diving, community dinners and weekend trips around Roatán.',
    h1: 'Life at Builders Node',
    crumb: 'Life',
    intro: 'Deep work in the mornings, founder sessions and sport in the afternoons, dinners and sunsets in the evenings, and trips around the island at the weekend.',
  },
  location: {
    path: '/location',
    title: 'Location: Duna Tower in Próspera, Roatán, Honduras',
    description:
      'Builders Node is in Duna Tower, the first residential building in Próspera, on Roatán: a Caribbean island on the Mesoamerican Barrier Reef, warm all year.',
    h1: 'Location',
    crumb: 'Location',
    intro: 'Duna Tower in Próspera, on the Caribbean island of Roatán, Honduras.',
  },
  faq: {
    path: '/faq',
    title: 'FAQ: Coliving at Builders Node in Próspera',
    description:
      'Answers about Builders Node: who it is for, what $999/month includes, the minimum stay, the apartment, internet speed, food and changing your dates.',
    h1: 'Frequently asked questions',
    crumb: 'FAQ',
    intro: 'Everything people ask before they apply. Can’t find your question? Write to us.',
  },
  contact: {
    path: '/contact',
    title: 'Contact Builders Node',
    description: 'Contact Builders Node by email or WhatsApp, or join the community on Discord, Telegram and Instagram.',
    h1: 'Contact',
    crumb: 'Contact',
    intro: 'Questions about a stay, partnerships or press: we read every message.',
  },
};
