/**
 * Search and share metadata for the public pages — one place, read by two:
 *
 *  - App.tsx, which swaps the head on client-side navigation (tabs, history,
 *    and crawlers that run JavaScript);
 *  - the build's prerender step (scripts/prerender.mjs, via
 *    src/entry-prerender.tsx), which writes each public page out as real HTML
 *    with its own head, so crawlers that don't run JavaScript — Bing, social
 *    previews, AI assistants — read the same page a visitor sees.
 *
 * Only metadata lives here. The visible copy stays in the page components.
 */
import type { FAQ } from '@/components/FAQSection';

export const SITE_ORIGIN = 'https://buildersnode.com';
export const SITE_NAME = 'Builders Node';
export const OG_IMAGE = `${SITE_ORIGIN}/og-cover.jpg`;
export const OG_IMAGE_ALT = 'Members working together in the Builders Node coworking lounge in Próspera';
export const CONTACT_EMAIL = 'hello@buildersnode.com';
export const SAME_AS = [
  'https://instagram.com/buildersnode',
  'https://discord.gg/Aa4jqe4dth',
  'https://t.me/buildersnodecom',
];

/** The pages that are prerendered and listed in the sitemap. */
export type PublicRoute = 'landing' | 'apply' | 'affiliate';

export type RouteMeta = {
  path: string;
  /** The output file the prerender writes, relative to dist/. */
  file: string;
  title: string;
  description: string;
  /** Breadcrumb label; the homepage has none. */
  crumb?: string;
  sitemapPriority: string;
  sitemapChangefreq: string;
};

export const ROUTES: Record<PublicRoute, RouteMeta> = {
  landing: {
    path: '/',
    file: 'index.html',
    title: 'Coliving for Founders in Próspera, Roatán — Builders Node',
    description:
      'Coliving community for founders, builders and creators in Próspera on Roatán, Honduras. Private apartment, coworking, pool and gym for $999/month. Stays of 1+ month.',
    sitemapPriority: '1.0',
    sitemapChangefreq: 'weekly',
  },
  apply: {
    path: '/apply',
    file: 'apply.html',
    title: 'Apply for Founder Coliving in Próspera — Builders Node',
    description:
      'Apply to Builders Node, a coliving community in Próspera for builders, founders and content creators. Five minutes; every application is read by a person.',
    crumb: 'Apply',
    sitemapPriority: '0.9',
    sitemapChangefreq: 'monthly',
  },
  affiliate: {
    path: '/affiliate',
    file: 'affiliate.html',
    title: 'Affiliate Program: Refer Founders to Coliving in Próspera — Builders Node',
    description:
      'Earn a reward for every founder you send to Builders Node, a coliving community in Próspera. Sign up, share your link, get paid when they join.',
    crumb: 'Affiliate program',
    sitemapPriority: '0.6',
    sitemapChangefreq: 'monthly',
  },
};

/** Words the pages are written around. Ignored by Google; read by others. */
export const KEYWORDS = [
  'coliving',
  'coliving for founders',
  'founder coliving',
  'startup coliving',
  'coliving community',
  'coliving for entrepreneurs',
  'digital nomad coliving',
  'remote work coliving',
  'Caribbean coliving',
  'coliving Honduras',
  'coliving Roatán',
  'Próspera',
  'Prospera ZEDE',
  'startup society',
  'network state',
  'founder community',
  'Builders Node',
].join(', ');

const ORG_ID = `${SITE_ORIGIN}/#organization`;
const WEBSITE_ID = `${SITE_ORIGIN}/#website`;
const PLACE_ID = `${SITE_ORIGIN}/#coliving`;

const ADDRESS = {
  '@type': 'PostalAddress',
  streetAddress: 'Duna Tower, Próspera',
  addressLocality: 'Roatán',
  addressRegion: 'Bay Islands',
  addressCountry: 'HN',
};

/** JSON-LD for a page, as one @graph. */
export function structuredData(route: PublicRoute, opts: { faq?: FAQ[] } = {}): object {
  const meta = ROUTES[route];
  const url = SITE_ORIGIN + meta.path;

  const graph: object[] = [
    {
      '@type': 'Organization',
      '@id': ORG_ID,
      name: SITE_NAME,
      url: `${SITE_ORIGIN}/`,
      logo: { '@type': 'ImageObject', url: `${SITE_ORIGIN}/icon-512.png`, width: 512, height: 512 },
      image: OG_IMAGE,
      description: 'A coliving community and startup society in Próspera, Roatán, for founders, builders and content creators.',
      email: CONTACT_EMAIL,
      address: ADDRESS,
      sameAs: SAME_AS,
      contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: CONTACT_EMAIL, availableLanguage: ['English'] },
    },
    {
      '@type': 'WebSite',
      '@id': WEBSITE_ID,
      name: SITE_NAME,
      url: `${SITE_ORIGIN}/`,
      inLanguage: 'en',
      publisher: { '@id': ORG_ID },
    },
    {
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: meta.title,
      description: meta.description,
      inLanguage: 'en',
      isPartOf: { '@id': WEBSITE_ID },
      about: { '@id': route === 'landing' ? PLACE_ID : ORG_ID },
      primaryImageOfPage: { '@type': 'ImageObject', url: OG_IMAGE, width: 1200, height: 630 },
      ...(meta.crumb ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}),
    },
  ];

  if (route === 'landing') {
    graph.push({
      '@type': ['LodgingBusiness', 'Residence'],
      '@id': PLACE_ID,
      name: `${SITE_NAME} Coliving`,
      url: `${SITE_ORIGIN}/`,
      description: meta.description,
      image: [OG_IMAGE],
      address: ADDRESS,
      parentOrganization: { '@id': ORG_ID },
      priceRange: '$999/month',
      currenciesAccepted: 'USD',
      amenityFeature: ['Private apartment', 'Coworking', 'Pool', 'Gym', 'Sauna', 'Community events'].map((name) => ({
        '@type': 'LocationFeatureSpecification',
        name,
        value: true,
      })),
      makesOffer: {
        '@type': 'Offer',
        name: 'Coliving',
        description: 'Your own private apartment in Duna Tower, with pool, coworking and gym in the building and a community of founders and builders. Stays of 1+ month.',
        url: `${SITE_ORIGIN}/apply`,
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          price: 999,
          priceCurrency: 'USD',
          unitCode: 'MON',
          unitText: 'month',
        },
        availability: 'https://schema.org/InStock',
      },
    });
  }

  if (opts.faq?.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: opts.faq.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    });
  }

  if (meta.crumb) {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${SITE_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: meta.crumb, item: url },
      ],
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}
