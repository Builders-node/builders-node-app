/**
 * Copy for the search landing pages: who the coliving is for, getting here
 * from each country, Roatán compared with other remote-work bases, and a
 * glossary. Facts about Builders Node come from the homepage and its FAQ;
 * travel facts match the Roatán travel guide on the blog.
 */
import type { FAQ } from '@/components/FAQSection';
import { AUDIENCE_EXTRA } from './extra/audiences';
import { COUNTRY_EXTRA } from './extra/countries';
import { COMPARE_EXTRA } from './extra/compare';
import { GLOSSARY_EXTRA } from './extra/glossary';
import { AUDIENCE_LINKS, COMPARE_LINKS, COUNTRY_LINKS, GLOSSARY_LINKS, GUIDE_LINKS, type SiteLink } from './links';

export type LandingKind = 'audience' | 'country' | 'compare' | 'glossary';

export type Section = { h: string; p?: string[]; list?: string[] };

export type Landing = {
  kind: LandingKind;
  slug: string;
  /** Meta title, without the brand suffix. */
  title: string;
  description: string;
  eyebrow: string;
  h1: string;
  intro: string;
  cover: string;
  coverAlt: string;
  sections: Section[];
  faq: FAQ[];
  /** Extra links shown first in "Related", beyond the page's own group. */
  related?: SiteLink[];
  /** A side-by-side table, for the comparisons. */
  table?: { label: string; roatan: string; other: string }[];
  otherName?: string;
};

export const KIND_META: Record<LandingKind, { base: string; hub: string; hubLabel: string; group: SiteLink[] }> = {
  audience: { base: '/coliving', hub: '/coliving', hubLabel: 'Coliving', group: AUDIENCE_LINKS },
  country: { base: '/coliving/from', hub: '/coliving', hubLabel: 'Coliving', group: COUNTRY_LINKS },
  compare: { base: '/compare', hub: '/compare', hubLabel: 'Compare', group: COMPARE_LINKS },
  glossary: { base: '/glossary', hub: '/glossary', hubLabel: 'Glossary', group: GLOSSARY_LINKS },
};

export const landingPath = (l: Pick<Landing, 'kind' | 'slug'>) => `${KIND_META[l.kind].base}/${l.slug}`;

/** What every stay includes, from the homepage. */
export const INCLUDED = [
  'Your own private, fully furnished studio in Duna Tower',
  'Coworking with an ocean view, in the building',
  'Pool, gym and sauna',
  'Internet at around 260 Mbps down and 250 Mbps up',
  'A community of founders and builders, with workshops and founder sessions',
  'Help with Próspera E-Residency',
];

const roatanTime =
  'Roatán is on Central Standard Time (UTC−6) all year, with no daylight saving, so your workday overlaps fully with teams across North America.';

// --- Who it's for -------------------------------------------------------------

const audiences: Landing[] = [
  {
    kind: 'audience',
    slug: 'startup-founders',
    title: 'Coliving for Startup Founders in Próspera, Roatán',
    description:
      'Founder coliving in Próspera, Roatán: your own apartment, ocean-view coworking and a builder community for $999/month. Start a company in 40 minutes.',
    eyebrow: 'Coliving for founders',
    h1: 'Coliving for startup founders',
    intro:
      'Builders Node is a coliving community for founders in Próspera, on the Caribbean island of Roatán. Live in your own apartment, work from an ocean-view coworking space, and spend a month or more around people who are building companies too.',
    cover: '/coliving/founders.jpg',
    coverAlt: 'Founders working together in the Builders Node coworking space',
    sections: [
      {
        h: 'Built for people building companies',
        p: [
          'Most coliving is designed for travellers. Builders Node is designed for founders: a quiet place to do deep work, fast internet, and a community where the conversation at dinner is about shipping, hiring and fundraising.',
          'It is not an accelerator. There is no curriculum, no equity and nothing mandatory. You keep running your company at your own pace and join workshops, founder sessions and weekend trips when you want.',
        ],
      },
      {
        h: 'Start a company in Próspera',
        p: [
          'Próspera is a privately governed jurisdiction built for starting companies. You can register and launch a business in as little as 40 minutes using its regulatory sandbox, with a simple tax system and rates as low as 1%–5%. Members get help with Próspera E-Residency as part of the stay.',
          'Your own tax position still depends on where you are a citizen and resident, so talk to an adviser before you plan around it.',
        ],
      },
      {
        h: 'A normal week',
        p: [
          'Mornings are for focused work in the coworking space. Afternoons might be a founder talk, a pickleball game or a dive on the reef. Evenings end at the pool and sauna on the 8th floor, or at a long-table community dinner. Weekends are for trips around the island.',
        ],
      },
    ],
    faq: [
      { q: 'Do I have to give up equity?', a: 'No. Builders Node is coliving, not an accelerator. There is no equity, no curriculum and nothing mandatory.' },
      { q: 'Can I register my company in Próspera while I stay?', a: 'Yes. Próspera lets you register a business in as little as 40 minutes, and members get help with Próspera E-Residency.' },
      { q: 'How long do founders usually stay?', a: 'The minimum stay is one month. Most people come for a month or more of focused work.' },
    ],
    related: [GUIDE_LINKS[0], GUIDE_LINKS[1], { label: 'What is a startup society?', href: '/glossary/startup-society' }],
  },
  {
    kind: 'audience',
    slug: 'ai-founders',
    title: 'Coliving for AI Founders and Researchers in Próspera',
    description:
      'Coliving for AI founders and researchers in Próspera, Roatán: 260 Mbps internet, ocean-view coworking and your own apartment for $999/month.',
    eyebrow: 'Coliving for AI builders',
    h1: 'Coliving for AI founders and researchers',
    intro:
      'If you are building with AI, the work is long, deep and fast-moving. Builders Node gives you a quiet apartment, an ocean-view coworking space with fast internet, and a community of AI researchers, engineers and founders in Próspera, Roatán.',
    cover: '/coliving/ai.jpg',
    coverAlt: 'Founders on a panel at an event in Próspera',
    sections: [
      {
        h: 'Set up for long build sessions',
        p: [
          'Internet in the building runs at around 260 Mbps down and 250 Mbps up, enough for large model downloads, video calls and remote GPU work. Your studio has its own desk and chair, and the coworking space is a floor away.',
        ],
      },
      {
        h: 'People to think with',
        p: [
          'Members include AI researchers, engineers and founders. Founder sessions and workshops are a chance to show what you are building and get honest feedback, and the best conversations often happen by the pool after work.',
        ],
      },
      {
        h: 'In sync with US teams',
        p: [roatanTime, 'If your investors, customers or collaborators are in San Francisco, Austin or New York, your calls happen in normal working hours.'],
      },
    ],
    faq: [
      { q: 'How fast is the internet?', a: 'Around 260 Mbps download and 250 Mbps upload.' },
      { q: 'Is there a program I need to follow?', a: 'No. There is no curriculum and nothing mandatory. You work on your own project at your own pace.' },
      { q: 'What does it cost?', a: '$999/month for your own apartment, coworking, pool, gym, sauna and the community. Stays are one month or longer.' },
    ],
    related: [{ label: 'Coliving for software engineers', href: '/coliving/software-engineers' }, GUIDE_LINKS[0]],
  },
  {
    kind: 'audience',
    slug: 'software-engineers',
    title: 'Coliving for Remote Software Engineers in the Caribbean',
    description:
      'Remote engineer? Work from Roatán on US hours: your own apartment, 260 Mbps internet, ocean-view coworking, pool and gym for $999/month.',
    eyebrow: 'Coliving for engineers',
    h1: 'Coliving for remote software engineers',
    intro:
      'Keep your remote job and move your desk to the Caribbean. Builders Node in Próspera, Roatán gives engineers a private apartment, fast internet, an ocean-view coworking space and a community of builders, all in a time zone that matches North America.',
    cover: '/coliving/engineers.jpg',
    coverAlt: 'Builders Node members working on laptops together',
    sections: [
      { h: 'Your normal working hours', p: [roatanTime, 'Stand-ups, pairing sessions and on-call shifts stay where they are.'] },
      {
        h: 'Everything in one building',
        p: ['You do not need to hunt for a café with decent Wi-Fi. Your apartment, the coworking space, the pool, the gym and the sauna are all in Duna Tower.'],
        list: INCLUDED,
      },
      {
        h: 'More than a desk',
        p: [
          'Other members are founders, engineers and creators working on their own things. If you have a side project, it is a good place to work on it in the evenings and get feedback from people who build.',
        ],
      },
    ],
    faq: [
      { q: 'Can I keep my US or Canadian job while I stay?', a: 'Yes, if your employer allows it. Check your employer\'s remote-work policy and your own tax situation before you go.' },
      { q: 'What is the apartment like?', a: 'A private studio with bed, desk, chair, dresser, closet, kitchen, bathroom, AC and a washing machine. Fully furnished: bring your clothes and laptop.' },
      { q: 'What is the minimum stay?', a: 'One month.' },
    ],
    related: [COUNTRY_LINKS[0], COUNTRY_LINKS[1], { label: 'Coliving for indie hackers', href: '/coliving/indie-hackers' }],
  },
  {
    kind: 'audience',
    slug: 'crypto-builders',
    title: 'Coliving for Crypto and Web3 Builders in Próspera',
    description:
      'Coliving for crypto and web3 builders in Próspera, Roatán: your own apartment, coworking and a community of builders for $999/month.',
    eyebrow: 'Coliving for crypto builders',
    h1: 'Coliving for crypto and web3 builders',
    intro:
      'Próspera is one of the best-known experiments in the startup society and network state movement, and a natural home for people building in crypto. Builders Node is where you live while you are there: your own apartment, coworking and a community of builders.',
    cover: '/coliving/crypto.jpg',
    coverAlt: 'A Bitcoin sign at a building entrance in Próspera',
    sections: [
      {
        h: 'Why crypto builders come to Próspera',
        p: [
          'Próspera has its own regulatory framework and a sandbox designed to let new kinds of businesses start without years of paperwork. You can register a company in as little as 40 minutes, and the tax system is simple, with rates as low as 1%–5%.',
          'Talk to a lawyer about your specific project. Builders Node helps members with Próspera E-Residency but does not give legal or tax advice.',
        ],
      },
      {
        h: 'A community that gets it',
        p: [
          'Members include crypto builders, founders, engineers and creators. You will not have to explain what you do from scratch, and founder sessions are a good place to test ideas on people who understand the space.',
        ],
      },
      { h: 'What is included', list: INCLUDED },
    ],
    faq: [
      { q: 'Is Próspera part of the network state movement?', a: 'Próspera is often discussed alongside startup societies and network states as a place built around a new model of governance. See our glossary entries on both.' },
      { q: 'Do you help with company setup?', a: 'Members get help with Próspera E-Residency. Help setting up your company is an optional add-on.' },
      { q: 'What does a stay cost?', a: '$999/month, with stays of one month or longer.' },
    ],
    related: [
      { label: 'What is a network state?', href: '/glossary/network-state' },
      { label: 'What is Próspera?', href: '/glossary/prospera' },
      GUIDE_LINKS[1],
    ],
  },
  {
    kind: 'audience',
    slug: 'digital-nomads',
    title: 'Digital Nomad Coliving in the Caribbean: Roatán, Honduras',
    description:
      'Digital nomad coliving on Roatán: a furnished studio, fast internet, coworking, pool and a builder community for $999/month. Nonstop from the US.',
    eyebrow: 'Coliving for digital nomads',
    h1: 'Digital nomad coliving in the Caribbean',
    intro:
      'Roatán is one of the easiest Caribbean islands to reach from North America, and Builders Node is a coliving base there for nomads who want to get real work done. Your own studio, fast internet, coworking, a pool and a community, from one month.',
    cover: '/coliving/nomads.jpg',
    coverAlt: 'Members relaxing in the pool at Builders Node',
    sections: [
      {
        h: 'Easy to reach',
        p: [
          'Roatán has nonstop flights from Miami, Houston, Dallas–Fort Worth, Atlanta, Denver and Toronto, plus seasonal routes from Minneapolis and Montreal. Citizens of the US, Canada, the UK and most of Europe do not need a visa for a tourist visit.',
        ],
      },
      {
        h: 'A base, not a hostel',
        p: [
          'You get a private, fully furnished studio with a kitchen, AC and a washing machine. Coworking, the pool, gym and sauna are in the same building. Bring your clothes and laptop.',
        ],
      },
      {
        h: 'Island life after work',
        p: [
          'Roatán sits on the Mesoamerican Barrier Reef. Members dive, play pickleball, go to community dinners and take weekend trips around the island.',
        ],
      },
    ],
    faq: [
      { q: 'Do I need a visa?', a: 'Citizens of the US, Canada, the UK and most of Europe do not need a visa for a tourist visit. Visitors usually get up to 90 days. Check your government\'s travel advice before you book.' },
      { q: 'What about food?', a: 'Your apartment has a kitchen, there is a supermarket 10 minutes away and plenty of restaurants nearby. A meal plan is an optional add-on.' },
      { q: 'What is the minimum stay?', a: 'One month.' },
    ],
    related: [GUIDE_LINKS[2], { label: 'What is a digital nomad?', href: '/glossary/digital-nomad' }, COMPARE_LINKS[0]],
  },
  {
    kind: 'audience',
    slug: 'content-creators',
    title: 'Coliving for Content Creators in Próspera, Roatán',
    description:
      'Coliving for creators on Roatán: a Caribbean backdrop, 250 Mbps uploads, your own studio and a community of founders for $999/month.',
    eyebrow: 'Coliving for creators',
    h1: 'Coliving for content creators',
    intro:
      'Builders Node is home to founders, builders and content creators in Próspera, Roatán. Upload at around 250 Mbps, film with the Caribbean as your backdrop, and spend your days around people building interesting things.',
    cover: '/coliving/creators.jpg',
    coverAlt: 'Members around an evening bonfire on Roatán',
    sections: [
      {
        h: 'Fast uploads, good light',
        p: [
          'Internet runs at around 260 Mbps down and 250 Mbps up, so long videos and live streams are not a problem. The island gives you reefs, jungle and sunsets over the sea a few minutes from your desk.',
        ],
      },
      {
        h: 'Stories worth telling',
        p: [
          'Próspera is one of the most talked-about startup cities in the world, and the people you live with are building companies, research projects and products. Creators find collaborators and subjects without leaving the building.',
        ],
      },
      { h: 'What is included', list: INCLUDED },
    ],
    faq: [
      { q: 'Can I film in the building?', a: 'Ask the team when you arrive, and always ask other members before they appear on camera.' },
      { q: 'How fast is the upload?', a: 'Around 250 Mbps.' },
      { q: 'What does it cost?', a: '$999/month, with stays of one month or longer.' },
    ],
    related: [{ label: 'Coliving for digital nomads', href: '/coliving/digital-nomads' }, GUIDE_LINKS[0]],
  },
  {
    kind: 'audience',
    slug: 'indie-hackers',
    title: 'Coliving for Indie Hackers and Solo Founders',
    description:
      'Coliving for indie hackers and solo founders in Próspera, Roatán: a private studio, coworking and a community of makers for $999/month.',
    eyebrow: 'Coliving for indie hackers',
    h1: 'Coliving for indie hackers and solo founders',
    intro:
      'Building alone is hard to sustain. Builders Node gives indie hackers and solo founders a month or more of focused work in Próspera, Roatán, with a private studio, an ocean-view coworking space and people around you who ship.',
    cover: '/coliving/indie.jpg',
    coverAlt: 'A private studio at Builders Node with an ocean view',
    sections: [
      {
        h: 'Momentum, not meetings',
        p: [
          'There is nothing mandatory. Most days are heads-down work. When you want feedback, founder sessions and workshops are where members show what they are building and get honest reactions.',
        ],
      },
      {
        h: 'A predictable monthly cost',
        p: [
          '$999/month covers your studio, coworking, pool, gym, sauna and the community. Your apartment has a kitchen, and a meal plan is an optional add-on.',
        ],
      },
      {
        h: 'Turn a project into a company',
        p: [
          'If your side project starts making money, Próspera lets you register a company in as little as 40 minutes, and members get help with Próspera E-Residency.',
        ],
      },
    ],
    faq: [
      { q: 'Is it only for funded startups?', a: 'No. Members include solo founders, engineers, creators and anyone working on something of their own.' },
      { q: 'Can I change my dates?', a: 'The team always tries to meet you halfway. If something comes up, tell them and you will work out new dates together.' },
      { q: 'What is the minimum stay?', a: 'One month.' },
    ],
    related: [{ label: 'Coliving for startup founders', href: '/coliving/startup-founders' }, { label: 'Próspera E-Residency', href: '/glossary/e-residency' }],
  },
];

// --- From each country --------------------------------------------------------

const countries: Landing[] = [
  {
    kind: 'country',
    slug: 'united-states',
    title: 'Coliving in Roatán for Americans: Flights, Visa, Time Zone',
    description:
      'Coliving in the Caribbean for Americans: nonstop flights to Roatán from Miami, Houston, Dallas, Atlanta and Denver, no visa, Central Time.',
    eyebrow: 'Coliving for Americans',
    h1: 'Coliving in Roatán from the United States',
    intro:
      'For Americans, Roatán is one of the closest places to live and work in the Caribbean. Builders Node in Próspera is a coliving community for founders and builders: your own apartment, coworking, pool and gym for $999/month, a short flight from home.',
    cover: '/blog/roatan.jpg',
    coverAlt: 'Pool overlooking the Caribbean Sea on Roatán',
    sections: [
      {
        h: 'Nonstop flights from the US',
        p: ['Roatán\'s airport is Juan Manuel Gálvez International (RTB). Nonstop routes include:'],
        list: [
          'Miami — American Airlines',
          'Houston — United Airlines',
          'Dallas–Fort Worth — American Airlines',
          'Atlanta — Delta',
          'Denver — United Airlines',
          'Minneapolis — Sun Country, seasonal (winter)',
        ],
      },
      {
        h: 'Entry and time zone',
        p: [
          'US citizens do not need a visa for a tourist visit. Your passport should be valid for at least six months after you arrive, and visitors usually get up to 90 days. Rules change, so check the State Department\'s travel advice before you book.',
          'Roatán is on Central Standard Time (UTC−6) all year. In winter that matches Chicago and Houston; in summer it is one hour behind Central and two behind Eastern.',
        ],
      },
      {
        h: 'Taxes for US citizens',
        p: [
          'The US taxes its citizens on worldwide income wherever they live. Próspera\'s low tax rates apply to companies and residents under its framework, but they do not replace your US filing. Talk to a US tax adviser before you plan around them.',
        ],
      },
    ],
    faq: [
      { q: 'How long is the flight from the US?', a: 'Nonstop flights from Miami and Houston are among the shortest. From most other cities you connect through one of the hub airports above.' },
      { q: 'Do Americans need a visa for Honduras?', a: 'Not for a tourist visit. Visitors usually get up to 90 days. Check current rules before you travel.' },
      { q: 'What does coliving at Builders Node cost?', a: '$999/month for your own apartment, coworking, pool, gym, sauna and the community, with stays of one month or longer.' },
    ],
    related: [GUIDE_LINKS[2], COMPARE_LINKS[3], { label: 'Coliving for software engineers', href: '/coliving/software-engineers' }],
  },
  {
    kind: 'country',
    slug: 'canada',
    title: 'Coliving in Roatán for Canadians: Flights and Entry',
    description:
      'Coliving in the Caribbean for Canadians: flights to Roatán from Toronto and Montreal, no visa for a tourist visit, and Canadian working hours.',
    eyebrow: 'Coliving for Canadians',
    h1: 'Coliving in Roatán from Canada',
    intro:
      'Swap a Canadian winter for a month or more on a Caribbean island without changing your working hours. Builders Node in Próspera, Roatán is coliving for founders and builders: your own apartment, coworking, pool and gym for $999/month.',
    cover: '/coliving/nomads.jpg',
    coverAlt: 'Members relaxing in the pool at Builders Node',
    sections: [
      {
        h: 'Flights from Canada',
        list: ['Toronto — Air Canada and WestJet', 'Montreal — Air Canada and WestJet, seasonal (winter)'],
        p: ['From Vancouver, Calgary and other cities you can connect through Toronto or a US hub such as Houston, Dallas or Miami. Schedules change through the year, so check with the airline.'],
      },
      {
        h: 'Entry and time zone',
        p: [
          'Canadian citizens do not need a visa for a tourist visit. Your passport should be valid for at least six months after you arrive, and visitors usually get up to 90 days. Check Canada\'s travel advice before you book.',
          'Roatán is on Central Standard Time (UTC−6) all year: one hour behind Toronto and Montreal in winter, two in summer, and level with Winnipeg in winter.',
        ],
      },
      {
        h: 'Why Canadians come in winter',
        p: [
          'Winter is when the seasonal Montreal flights run, and it is the easiest time to trade snow for reefs, a pool and a community of builders while keeping your job, your clients and your calls.',
        ],
      },
    ],
    faq: [
      { q: 'Are there direct flights from Canada to Roatán?', a: 'Yes. Air Canada and WestJet fly from Toronto, and seasonally from Montreal in winter.' },
      { q: 'Do Canadians need a visa for Honduras?', a: 'Not for a tourist visit. Visitors usually get up to 90 days. Check current rules before you travel.' },
      { q: 'What is the minimum stay?', a: 'One month.' },
    ],
    related: [GUIDE_LINKS[2], { label: 'Digital nomad coliving', href: '/coliving/digital-nomads' }],
  },
  {
    kind: 'country',
    slug: 'united-kingdom',
    title: 'Coliving in Roatán from the UK: Flights, Visa, Time Zone',
    description:
      'Coliving in the Caribbean from the UK: getting to Roatán via a US hub, entry without a visa, the time difference, and life at Builders Node.',
    eyebrow: 'Coliving from the UK',
    h1: 'Coliving in Roatán from the United Kingdom',
    intro:
      'Builders Node is a coliving community for founders and builders in Próspera, on Roatán. For people from the UK it is a way to spend a month or more working from the Caribbean, in a time zone that overlaps with both London mornings and North American afternoons.',
    cover: '/coliving/founders.jpg',
    coverAlt: 'Founders working together in the Builders Node coworking space',
    sections: [
      {
        h: 'Getting there from the UK',
        p: [
          'There are no nonstop flights from the UK to Roatán. Most people connect through a US hub with a nonstop to the island, such as Miami, Houston, Dallas–Fort Worth or Atlanta. Travelling through the US usually needs an ESTA even if you are only connecting, so apply before you book.',
        ],
      },
      {
        h: 'Entry and time zone',
        p: [
          'British citizens do not need a visa for a tourist visit. Your passport should be valid for at least six months after you arrive, and visitors usually get up to 90 days. Check the UK government\'s travel advice before you book.',
          'Roatán is on UTC−6 all year: six hours behind London in winter and seven in summer. Your late mornings overlap with the UK afternoon, and the rest of the day lines up with North America.',
        ],
      },
      { h: 'What is included', list: INCLUDED },
    ],
    faq: [
      { q: 'Do I need an ESTA to connect through the US?', a: 'Usually yes, if you travel under the Visa Waiver Program, even when you are only changing planes. Check the US government\'s rules before you book.' },
      { q: 'Do British citizens need a visa for Honduras?', a: 'Not for a tourist visit. Visitors usually get up to 90 days. Check current rules before you travel.' },
      { q: 'What does it cost?', a: '$999/month, with stays of one month or longer.' },
    ],
    related: [COUNTRY_LINKS[3], COMPARE_LINKS[1], GUIDE_LINKS[1]],
  },
  {
    kind: 'country',
    slug: 'europe',
    title: 'Coliving in Roatán from Europe: Flights, Visa, Time Zone',
    description:
      'Coliving in the Caribbean from Europe: getting to Roatán, visa-free entry for most EU citizens, the time difference, and founder coliving.',
    eyebrow: 'Coliving from Europe',
    h1: 'Coliving in Roatán from Europe',
    intro:
      'Builders Node in Próspera, Roatán is a coliving community for founders and builders, with your own apartment, coworking, pool and gym for $999/month. For Europeans it is a base in the Caribbean that also puts you in the same working day as North American customers and investors.',
    cover: '/coliving/engineers.jpg',
    coverAlt: 'Builders Node members working on laptops together',
    sections: [
      {
        h: 'Getting there from Europe',
        p: [
          'There are no nonstop flights from Europe to Roatán. Most people connect through a US hub with a nonstop to the island (Miami, Houston, Dallas–Fort Worth or Atlanta), or through the Honduran mainland. If you connect in the US under the Visa Waiver Program you usually need an ESTA, even just to change planes.',
        ],
      },
      {
        h: 'Entry and time zone',
        p: [
          'Citizens of most European countries do not need a visa for a tourist visit. Your passport should be valid for at least six months after you arrive, and visitors usually get up to 90 days. Check your government\'s travel advice before you book.',
          'Roatán is on UTC−6 all year: seven hours behind Central European Time in winter and eight in summer.',
        ],
      },
      {
        h: 'Why Europeans come',
        p: [
          'If you are building for the US market, living in a North American time zone for a month or more, around founders who build for it too, is a good way to get closer to your customers.',
        ],
      },
    ],
    faq: [
      { q: 'Do EU citizens need a visa for Honduras?', a: 'Citizens of most European countries do not need one for a tourist visit. Check your government\'s current advice.' },
      { q: 'What is the time difference with Europe?', a: 'Seven hours behind Central European Time in winter and eight in summer.' },
      { q: 'What is the minimum stay?', a: 'One month.' },
    ],
    related: [COUNTRY_LINKS[2], COMPARE_LINKS[1], GUIDE_LINKS[1]],
  },
];

// --- Comparisons --------------------------------------------------------------

function compare(
  slug: string,
  other: string,
  opts: {
    description: string;
    intro: string;
    tz: string;
    flights: string;
    whyOther: string;
    whyRoatan: string;
    cover: string;
    coverAlt: string;
  },
): Landing {
  return {
    kind: 'compare',
    slug,
    otherName: other,
    title: `Roatán vs ${other} for Remote Work and Coliving`,
    description: opts.description,
    eyebrow: 'Compare',
    h1: `Roatán vs ${other}: where to live and build`,
    intro: opts.intro,
    cover: opts.cover,
    coverAlt: opts.coverAlt,
    table: [
      { label: 'Time zone', roatan: 'UTC−6 all year (Central Time)', other: opts.tz },
      { label: 'From North America', roatan: 'Nonstop from Miami, Houston, Dallas, Atlanta, Denver and Toronto', other: opts.flights },
      { label: 'Company setup', roatan: 'Register in Próspera in as little as 40 minutes', other: 'Depends on local rules and your residency' },
      { label: 'Founder coliving', roatan: 'Builders Node: apartment, coworking, pool, gym, $999/month', other: 'Varies' },
    ],
    sections: [
      { h: `When ${other} is the better choice`, p: [opts.whyOther] },
      { h: 'When Roatán is the better choice', p: [opts.whyRoatan] },
      {
        h: 'Living at Builders Node',
        p: ['Builders Node is a coliving community for founders, builders and creators in Próspera, on Roatán. Stays are one month or longer, and every application is read by a person.'],
        list: INCLUDED,
      },
    ],
    faq: [
      { q: `Is Roatán or ${other} better for working with US teams?`, a: `Roatán is on UTC−6 all year, so the workday overlaps fully with North America. ${other} is on ${opts.tz}.` },
      { q: 'How much does coliving at Builders Node cost?', a: '$999/month for your own apartment, coworking, pool, gym, sauna and the community.' },
      { q: 'Can I start a company while I am there?', a: 'In Próspera you can register a business in as little as 40 minutes, and members get help with Próspera E-Residency.' },
    ],
  };
}

const comparisons: Landing[] = [
  compare('roatan-vs-bali', 'Bali', {
    description: 'Roatán vs Bali for remote workers and founders: time zones, flights from North America, company setup, and founder coliving at Builders Node in Próspera.',
    intro: 'Bali is the best-known digital nomad base in the world. Roatán is a Caribbean island much closer to North America. Here is how they compare if you are a founder or remote worker deciding where to spend the next few months.',
    tz: 'UTC+8, 13–16 hours ahead of the continental US',
    flights: 'No nonstop flights from the continental US; usually a connection in Asia or the Middle East',
    whyOther: 'Bali has a huge, long-established nomad scene, a wide choice of cafés and coworking spaces, and it is close to the rest of Southeast Asia. If your team and customers are in Asia or Australia, its time zone works in your favour.',
    whyRoatan: 'If you work with North America, Roatán keeps you in the same working day instead of on late-night calls, and a nonstop flight from several US cities gets you there. Próspera also lets you register a company in as little as 40 minutes.',
    cover: '/coliving/nomads.jpg',
    coverAlt: 'Members relaxing in the pool at Builders Node',
  }),
  compare('roatan-vs-lisbon', 'Lisbon', {
    description: 'Roatán vs Lisbon for founders and remote workers: time zones, flights, climate, company setup and founder coliving at Builders Node in Próspera.',
    intro: 'Lisbon became Europe\'s startup and nomad capital over the last decade. Roatán is a Caribbean island on Central Time. Here is how they compare for founders deciding where to build.',
    tz: 'UTC+0 in winter, UTC+1 in summer',
    flights: 'Nonstop flights from several US East Coast cities and from Toronto',
    whyOther: 'Lisbon is a big city with a large tech scene, frequent startup events and easy travel across Europe. If you are building for the European market or want city life, it is hard to beat.',
    whyRoatan: 'Roatán is warm all year, keeps you on North American hours, and puts your home, coworking, pool and gym in one building. It suits a month or more of focused work in a small community rather than a city.',
    cover: '/coliving/engineers.jpg',
    coverAlt: 'Builders Node members working on laptops together',
  }),
  compare('roatan-vs-medellin', 'Medellín', {
    description: 'Roatán vs Medellín for remote work: time zones, flights from the US, lifestyle, company setup and founder coliving at Builders Node in Próspera.',
    intro: 'Medellín is one of Latin America\'s most popular cities for remote workers. Roatán is a Caribbean island a short flight from the US. Both share a North American working day. Here is how they differ.',
    tz: 'UTC−5 all year',
    flights: 'Nonstop flights from Miami, New York and other US cities',
    whyOther: 'Medellín is a large city with mild weather all year, a big nomad community, a lively food and nightlife scene, and plenty of Spanish practice.',
    whyRoatan: 'Roatán is an island on the Mesoamerican Barrier Reef: beaches, diving and a slower pace. At Builders Node you live in a small community of founders with everything in one building, and Próspera offers fast company setup.',
    cover: '/coliving/ai.jpg',
    coverAlt: 'Founders on a panel at an event in Próspera',
  }),
  compare('roatan-vs-mexico-city', 'Mexico City', {
    description: 'Roatán vs Mexico City for founders and remote workers: same time zone, different lifestyle. Flights, company setup and founder coliving at Builders Node.',
    intro: 'Mexico City and Roatán are on the same clock, UTC−6 all year. One is one of the largest cities in the world; the other is a Caribbean island. Here is how to choose.',
    tz: 'UTC−6 all year',
    flights: 'Nonstop flights from most major US and Canadian cities',
    whyOther: 'Mexico City has world-class food and culture, a big startup scene and nonstop flights almost everywhere. If you want a city with endless things to do, it is a great choice.',
    whyRoatan: 'Roatán trades the city for the sea: reefs, beaches and a quieter rhythm for deep work. Builders Node gives you an apartment, coworking, pool and gym in one building and a community of founders, and Próspera offers fast company setup.',
    cover: '/blog/roatan.jpg',
    coverAlt: 'Pool overlooking the Caribbean Sea on Roatán',
  }),
  compare('roatan-vs-tulum', 'Tulum', {
    description: 'Roatán vs Tulum for remote work: two Caribbean bases compared on time zone, flights, community and founder coliving at Builders Node in Próspera.',
    intro: 'Tulum and Roatán are both on the Caribbean, both popular with remote workers from North America. Here is how they compare if you are a founder planning a month or more.',
    tz: 'UTC−5 all year',
    flights: 'Nonstop flights to Cancún and Tulum from many US and Canadian cities',
    whyOther: 'Tulum has a large wellness and nomad scene, cenotes and ruins nearby, and flights to Cancún from almost everywhere in North America.',
    whyRoatan: 'Roatán sits on the Mesoamerican Barrier Reef and is quieter. Builders Node is built for founders rather than tourists: fast internet, an ocean-view coworking space, and a community of people building companies. Próspera adds fast company setup.',
    cover: '/coliving/creators.jpg',
    coverAlt: 'Members around an evening bonfire on Roatán',
  }),
  compare('roatan-vs-chiang-mai', 'Chiang Mai', {
    description: 'Roatán vs Chiang Mai for digital nomads and founders: time zones, flights, community and founder coliving at Builders Node in Próspera.',
    intro: 'Chiang Mai has been a favourite of digital nomads for years. Roatán is a Caribbean island close to North America. Here is how they compare.',
    tz: 'UTC+7, 12–15 hours ahead of the continental US',
    flights: 'No nonstop flights from North America; usually two connections',
    whyOther: 'Chiang Mai has a long-running nomad community, plenty of coworking spaces and easy access to the rest of Southeast Asia.',
    whyRoatan: 'For anyone working with North America, Roatán keeps you on the same hours and is a single flight from several US cities. It is also by the sea, and Builders Node puts your home, coworking, pool and gym in one building.',
    cover: '/coliving/indie.jpg',
    coverAlt: 'A private studio at Builders Node with an ocean view',
  }),
  compare('roatan-vs-dubai', 'Dubai', {
    description: 'Roatán vs Dubai for founders: time zones, flights from North America, company setup and founder coliving at Builders Node in Próspera.',
    intro: 'Dubai and Próspera both attract founders with business-friendly rules. They could not be more different places to live. Here is how they compare.',
    tz: 'UTC+4, 8–12 hours ahead of the continental US',
    flights: 'Nonstop flights from several major US cities',
    whyOther: 'Dubai is a global business hub with a large finance and crypto scene, direct flights everywhere and big-city infrastructure. If you are building for the Middle East or Asia, it is a natural base.',
    whyRoatan: 'Roatán keeps you on North American hours and gives you an island, a reef and a small community of founders instead of a city. In Próspera you can register a company in as little as 40 minutes, with tax rates as low as 1%–5%.',
    cover: '/coliving/founders.jpg',
    coverAlt: 'Founders working together in the Builders Node coworking space',
  }),
];

// --- Glossary -----------------------------------------------------------------

const glossary: Landing[] = [
  {
    kind: 'glossary',
    slug: 'coliving',
    title: 'What Is Coliving? Meaning, Types and How It Works',
    description: 'Coliving explained: what it means, how it differs from renting or a hostel, what is usually included, and who it suits.',
    eyebrow: 'Glossary',
    h1: 'What is coliving?',
    intro:
      'Coliving is a way of living where residents have their own private space and share a community, common areas and services with others. Rent is usually monthly and all-in, rooms come furnished, and the community is part of what you pay for.',
    cover: '/blog/founders.jpg',
    coverAlt: 'Builders Node members talking in the lounge',
    sections: [
      {
        h: 'How coliving differs from renting',
        list: [
          'Shorter, flexible stays, often from one month',
          'Furnished rooms or apartments, so you arrive with a suitcase',
          'One monthly price that usually covers utilities, internet and shared spaces',
          'A community and events organised by the operator',
        ],
      },
      {
        h: 'Types of coliving',
        p: [
          'Some coliving is aimed at city renters who want a furnished room. Some is aimed at digital nomads moving every few months. A growing type is themed coliving built around a shared purpose, such as founder or startup coliving, where residents are building companies.',
        ],
      },
      {
        h: 'Founder coliving: an example',
        p: [
          'At Builders Node in Próspera, Roatán, each member has a private studio, and the building has coworking, a pool, a gym and a sauna. The community is founders, engineers and creators, with workshops and founder sessions. It costs $999/month, from one month.',
        ],
      },
    ],
    faq: [
      { q: 'Is coliving the same as a hostel?', a: 'No. Coliving usually gives you a private room or apartment, monthly stays and a stable community, while hostels are for short stays.' },
      { q: 'Who is coliving for?', a: 'Remote workers, digital nomads, people new to a city, and, in themed coliving, groups like founders or creators.' },
      { q: 'How long do people stay in coliving?', a: 'Typically one month or more. At Builders Node the minimum stay is one month.' },
    ],
    related: [{ label: 'Coliving for startup founders', href: '/coliving/startup-founders' }, GUIDE_LINKS[0]],
  },
  {
    kind: 'glossary',
    slug: 'prospera',
    title: 'What Is Próspera? The Startup City on Roatán, Explained',
    description: 'Próspera explained: a privately governed jurisdiction on Roatán, Honduras, with its own rules, fast company registration and low taxes.',
    eyebrow: 'Glossary',
    h1: 'What is Próspera?',
    intro:
      'Próspera is a privately governed jurisdiction on the island of Roatán, Honduras, designed for starting and running companies. It has its own regulatory framework, a regulatory sandbox for new kinds of business, and a simplified tax system.',
    cover: '/blog/prospera.jpg',
    coverAlt: 'The Builders Node building in Próspera, surrounded by jungle',
    sections: [
      {
        h: 'Key facts',
        list: [
          'Location: Roatán, in Honduras\'s Bay Islands',
          'Company registration in as little as 40 minutes through its regulatory sandbox',
          'Tax rates as low as 1%–5%, with minimal reporting',
          'Próspera E-Residency lets you run a company there without living there full time',
          'Startups in Próspera have raised over $50 million',
        ],
      },
      {
        h: 'Legal status',
        p: [
          'Próspera was set up under Honduras\'s ZEDE law. Honduras\'s Congress repealed that law in 2022, and the status of Próspera has since been the subject of legal disputes between its developers and the Honduran government. Get local legal advice before you rely on its framework.',
        ],
      },
      {
        h: 'Living in Próspera',
        p: [
          'Builders Node is a coliving community in Duna Tower in Próspera. Members get a private studio, coworking, pool, gym and sauna, a community of founders, and help with Próspera E-Residency, for $999/month.',
        ],
      },
    ],
    faq: [
      { q: 'Where is Próspera?', a: 'On the island of Roatán in the Bay Islands of Honduras.' },
      { q: 'How fast can I register a company in Próspera?', a: 'In as little as 40 minutes using its regulatory sandbox.' },
      { q: 'Can I live in Próspera?', a: 'Yes. Builders Node offers coliving in Duna Tower in Próspera, from one month.' },
    ],
    related: [GUIDE_LINKS[1], { label: 'Próspera E-Residency', href: '/glossary/e-residency' }, { label: 'Charter city', href: '/glossary/charter-city' }],
  },
  {
    kind: 'glossary',
    slug: 'e-residency',
    title: 'Próspera E-Residency: What It Is and Who It Is For',
    description: 'Próspera E-Residency explained: register and run a company in Próspera without living there full time, and who it is for.',
    eyebrow: 'Glossary',
    h1: 'What is Próspera E-Residency?',
    intro:
      'Próspera E-Residency is a status that lets you register and run a company in Próspera without living there full time. It is one of the main reasons founders look at Próspera.',
    cover: '/coliving/ai.jpg',
    coverAlt: 'Founders on a panel at an event in Próspera',
    sections: [
      {
        h: 'What it is for',
        p: [
          'E-Residency connects you to Próspera\'s regulatory framework as a person, so that you can set up companies there and use its regulatory sandbox, where a business can be registered in as little as 40 minutes.',
        ],
      },
      {
        h: 'What it does not do',
        p: [
          'E-Residency does not change your citizenship or, on its own, your tax residency. Where you owe taxes still depends on your own country\'s rules, so talk to an adviser.',
        ],
      },
      {
        h: 'Getting help',
        p: ['Builders Node members get help with Próspera E-Residency as part of their stay, and help setting up a company is an optional add-on.'],
      },
    ],
    faq: [
      { q: 'Do I need to live in Próspera to use E-Residency?', a: 'No. It is designed for people who do not live there full time.' },
      { q: 'Does E-Residency make me a tax resident of Honduras?', a: 'Not on its own. Your tax position depends on your own country\'s rules. Talk to an adviser.' },
      { q: 'Does Builders Node help with E-Residency?', a: 'Yes, members get help with it as part of the stay.' },
    ],
    related: [{ label: 'What is Próspera?', href: '/glossary/prospera' }, { label: 'Coliving for startup founders', href: '/coliving/startup-founders' }],
  },
  {
    kind: 'glossary',
    slug: 'startup-society',
    title: 'What Is a Startup Society? Definition and Examples',
    description: 'A startup society is a new community built like a startup: small, experimental and opt-in. What it means and how it relates to network states.',
    eyebrow: 'Glossary',
    h1: 'What is a startup society?',
    intro:
      'A startup society is a new community, and sometimes a new jurisdiction, built the way a startup is built: small at first, experimental, and joined by choice. The idea is to try new ways of living and governing, and grow the ones that work.',
    cover: '/coliving/founders.jpg',
    coverAlt: 'Founders working together in the Builders Node coworking space',
    sections: [
      {
        h: 'Common traits',
        list: [
          'Membership is opt-in',
          'Built around shared values or a shared purpose',
          'Often experiments with governance, regulation or how services are provided',
          'Starts small and grows if people want to join',
        ],
      },
      {
        h: 'Startup societies and network states',
        p: [
          'The terms overlap. A network state, in Balaji Srinivasan\'s framing, is an online community that eventually gains physical territory and recognition. Startup societies are often the physical, place-based experiments in the same movement.',
        ],
      },
      {
        h: 'Builders Node',
        p: [
          'Builders Node describes itself as a startup society for builders, creators and visionaries: a coliving community in Próspera on Roatán where members live, work and build together.',
        ],
      },
    ],
    faq: [
      { q: 'Is a startup society a country?', a: 'Usually not. Most are communities or special jurisdictions inside existing countries.' },
      { q: 'Is Próspera a startup society?', a: 'Próspera is often discussed as one: a new jurisdiction built around a different model of governance.' },
      { q: 'Can I visit one?', a: 'Yes. Builders Node in Próspera welcomes members for stays of one month or longer.' },
    ],
    related: [{ label: 'Network state', href: '/glossary/network-state' }, { label: 'Charter city', href: '/glossary/charter-city' }],
  },
  {
    kind: 'glossary',
    slug: 'network-state',
    title: 'What Is a Network State? Meaning and Real-World Examples',
    description: 'The network state, explained: Balaji Srinivasan\'s idea of an online community that gains land and recognition, and where to see it today.',
    eyebrow: 'Glossary',
    h1: 'What is a network state?',
    intro:
      'A network state is an idea popularised by Balaji Srinivasan in his 2022 book The Network State: a highly aligned online community, with a shared purpose, that crowdfunds physical territory around the world and eventually seeks diplomatic recognition.',
    cover: '/coliving/crypto.jpg',
    coverAlt: 'A Bitcoin sign at a building entrance in Próspera',
    sections: [
      {
        h: 'The core idea',
        p: [
          'Instead of starting from land, a network state starts from people: a community that forms online, builds trust and a shared culture, and then begins to live together in physical places, which may be spread across many countries.',
        ],
      },
      {
        h: 'In practice',
        p: [
          'Most real-world projects today are smaller steps: pop-up cities, coliving communities and special jurisdictions where people who share these ideas live and work together. Próspera on Roatán is one of the places most often mentioned in these discussions.',
        ],
      },
      {
        h: 'See it for yourself',
        p: ['Builders Node is a coliving community in Próspera for founders, builders and creators, and a place to meet people interested in startup societies and new models of governance.'],
      },
    ],
    faq: [
      { q: 'Who came up with the network state?', a: 'The term was popularised by Balaji Srinivasan in his 2022 book The Network State.' },
      { q: 'Is a network state the same as a startup society?', a: 'They overlap. Startup societies are often the physical experiments; a network state is the larger vision.' },
      { q: 'Where can I experience it?', a: 'Coliving communities such as Builders Node in Próspera are one way to live among people building in this space.' },
    ],
    related: [{ label: 'Startup society', href: '/glossary/startup-society' }, { label: 'Coliving for crypto builders', href: '/coliving/crypto-builders' }],
  },
  {
    kind: 'glossary',
    slug: 'charter-city',
    title: 'What Is a Charter City? Definition, History and Examples',
    description: 'A charter city is a new city with its own rules inside an existing country. Where the idea comes from, how it works, and Próspera as an example.',
    eyebrow: 'Glossary',
    h1: 'What is a charter city?',
    intro:
      'A charter city is a new city, inside an existing country, that is governed by its own set of rules, written down in a charter. The idea is that better rules can attract people, companies and investment faster than reforming a whole country.',
    cover: '/blog/prospera.jpg',
    coverAlt: 'The Builders Node building in Próspera',
    sections: [
      {
        h: 'Where the idea comes from',
        p: [
          'The economist Paul Romer brought the idea to wide attention around 2009. Special economic zones such as Shenzhen are often cited as earlier examples of how new rules in a defined area can change an economy.',
        ],
      },
      {
        h: 'How charter cities work',
        list: [
          'A defined area with its own rules for business, property or governance',
          'An agreement with the host country that sets out what those rules cover',
          'People and companies choose to move there',
        ],
      },
      {
        h: 'Próspera',
        p: [
          'Próspera on Roatán, Honduras is one of the best-known recent projects in this tradition, with its own regulatory framework for companies. Its legal status has been disputed since Honduras repealed its ZEDE law in 2022.',
        ],
      },
    ],
    faq: [
      { q: 'Who invented the charter city idea?', a: 'The economist Paul Romer popularised it around 2009.' },
      { q: 'Is Próspera a charter city?', a: 'It is often described as one: a new jurisdiction with its own regulatory framework inside Honduras.' },
      { q: 'Can I live in a charter city?', a: 'In Próspera, Builders Node offers coliving for founders and builders from one month.' },
    ],
    related: [{ label: 'What is Próspera?', href: '/glossary/prospera' }, { label: 'Startup society', href: '/glossary/startup-society' }],
  },
  {
    kind: 'glossary',
    slug: 'digital-nomad',
    title: 'What Is a Digital Nomad? Meaning and Where to Go',
    description: 'A digital nomad works remotely while living in different places. What the lifestyle involves, what nomads look for, and Roatán as a base.',
    eyebrow: 'Glossary',
    h1: 'What is a digital nomad?',
    intro:
      'A digital nomad is someone who works remotely, usually online, while living in different places rather than one fixed home. Many stay a month or more in each place and look for fast internet, a good place to work and a community.',
    cover: '/coliving/nomads.jpg',
    coverAlt: 'Members relaxing in the pool at Builders Node',
    sections: [
      {
        h: 'What nomads look for in a base',
        list: [
          'Fast, reliable internet',
          'A time zone that works with their clients or team',
          'Furnished housing on flexible, monthly terms',
          'A community, so moving does not mean being alone',
          'Easy entry rules and flights',
        ],
      },
      {
        h: 'Coliving and nomads',
        p: [
          'Coliving fits the nomad lifestyle well: one monthly price, a furnished place, coworking and a ready-made community. Some coliving spaces are built around a theme; Builders Node in Próspera is built for founders and builders.',
        ],
      },
      {
        h: 'Roatán as a base',
        p: [roatanTime, 'It has nonstop flights from several US cities and Toronto, and most visitors from North America and Europe do not need a visa for a tourist visit.'],
      },
    ],
    faq: [
      { q: 'Do digital nomads need a special visa?', a: 'It depends on the country and how long you stay. For Honduras, citizens of the US, Canada, the UK and most of Europe do not need a visa for a tourist visit. Check current rules.' },
      { q: 'How long do nomads stay in one place?', a: 'Often one to three months. At Builders Node the minimum stay is one month.' },
      { q: 'What does coliving at Builders Node cost?', a: '$999/month for your own apartment, coworking, pool, gym, sauna and the community.' },
    ],
    related: [{ label: 'Digital nomad coliving', href: '/coliving/digital-nomads' }, COMPARE_LINKS[0]],
  },
];

const EXTRA: Record<LandingKind, Record<string, { sections: Section[]; faq: FAQ[]; rows?: NonNullable<Landing['table']> }>> = {
  audience: AUDIENCE_EXTRA,
  country: COUNTRY_EXTRA,
  compare: COMPARE_EXTRA,
  glossary: GLOSSARY_EXTRA,
};

/** Sections that close a page and stay last when the longer copy is added. */
const CLOSING = new Set(['What is included', 'Living at Builders Node']);

/** Each page's own copy, with the longer copy from ./extra added before its closing section. */
function withExtra(page: Landing): Landing {
  const extra = EXTRA[page.kind][page.slug];
  if (!extra) return page;
  const closing = page.sections.filter((s) => CLOSING.has(s.h));
  const body = page.sections.filter((s) => !CLOSING.has(s.h));
  return {
    ...page,
    sections: [...body, ...extra.sections, ...closing],
    faq: [...page.faq, ...extra.faq],
    table: page.table && extra.rows ? [...page.table, ...extra.rows] : page.table,
  };
}

export const LANDINGS: Landing[] = [...audiences, ...countries, ...comparisons, ...glossary].map(withExtra);

export const landingsOf = (kind: LandingKind) => LANDINGS.filter((l) => l.kind === kind);

export const getLanding = (kind: LandingKind, slug: string) => LANDINGS.find((l) => l.kind === kind && l.slug === slug);

/** Hub pages: the index for each group. */
export const HUB_PAGES = {
  coliving: {
    path: '/coliving',
    title: 'Coliving Guides: Próspera, Roatán for Founders and Nomads',
    h1: 'Coliving guides',
    description:
      'What coliving at Builders Node in Próspera, Roatán looks like for founders, engineers, crypto builders, nomads and creators, and how to get here.',
  },
  compare: {
    path: '/compare',
    title: 'Roatán vs Bali, Lisbon, Medellín and More for Remote Work',
    h1: 'Roatán compared',
    description:
      'Roatán compared with Bali, Lisbon, Medellín, Mexico City, Tulum, Chiang Mai and Dubai for founders and remote workers: time zones, flights and company setup.',
  },
  glossary: {
    path: '/glossary',
    title: 'Glossary: Coliving, Próspera, Network States',
    h1: 'Glossary',
    description:
      'Plain-English definitions of coliving, Próspera, E-Residency, startup societies, network states, charter cities and digital nomads.',
  },
} as const;
