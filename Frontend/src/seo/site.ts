/**
 * Search and share metadata for the public pages, in one place. Read by the
 * Next.js routes (metadata, JSON-LD, sitemap, llms.txt) and by App.tsx, which
 * swaps the head when the member app moves between views on the client.
 *
 * Only metadata lives here. The visible copy stays in the page components.
 */
import type { Metadata } from 'next';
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

/** The server-rendered marketing pages, each listed in the sitemap. */
export type PublicRoute = 'landing' | 'apply' | 'affiliate';

export type RouteMeta = {
  path: string;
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
    title: 'Coliving for Founders in Próspera, Roatán — Builders Node',
    description:
      'Coliving for founders, builders and creators in Próspera on Roatán, Honduras. Private apartment, coworking, pool and gym for $999/month.',
    sitemapPriority: '1.0',
    sitemapChangefreq: 'weekly',
  },
  apply: {
    path: '/apply',
    title: 'Apply for Founder Coliving in Próspera — Builders Node',
    description:
      'Apply to Builders Node, a coliving community in Próspera for builders, founders and content creators. Five minutes; every application is read by a person.',
    crumb: 'Apply',
    sitemapPriority: '0.9',
    sitemapChangefreq: 'monthly',
  },
  affiliate: {
    path: '/affiliate',
    title: 'Affiliate Program: Refer Founders — Builders Node',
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

/** Next.js metadata for a marketing page: title, description, canonical, social. */
export function pageMetadata(route: PublicRoute): Metadata {
  const meta = ROUTES[route];
  return {
    title: meta.title,
    description: meta.description,
    alternates: {
      canonical: meta.path,
      // One English site, written for these regions. All point at the same URL.
      languages: Object.fromEntries(HREFLANGS.map((lang) => [lang, meta.path])),
    },
    robots: INDEXABLE_ROBOTS,
    openGraph: { url: meta.path, title: meta.title, description: meta.description },
    twitter: { title: meta.title, description: meta.description },
  };
}

export const HREFLANGS = ['en', 'en-US', 'en-CA', 'en-GB', 'en-AU', 'x-default'];

export const INDEXABLE_ROBOTS: Metadata['robots'] = {
  index: true,
  follow: true,
  googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
};

/**
 * A page title with the brand after it, when that still fits the ~60
 * characters a search result shows; otherwise the title alone, so the words
 * that matter aren't the ones cut off.
 */
export function withBrand(title: string): string {
  const branded = `${title} — ${SITE_NAME}`;
  return branded.length <= 62 ? branded : title;
}

/** JSON-LD as a script tag's contents, safe against `</script>` in any string. */
export function jsonLdString(data: object): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

// --- Blog --------------------------------------------------------------------

export const BLOG = {
  path: '/blog',
  title: 'Blog: Coliving, Próspera and Startups Abroad — Builders Node',
  description:
    'Guides from Builders Node on coliving for founders, life and business in Próspera, getting to Roatán from the US and Canada, and building a company abroad.',
};

type PostLike = {
  slug: string;
  title: string;
  /** A shorter title for search results, when the headline is long. */
  metaTitle?: string;
  metaDescription?: string;
  description: string;
  date: string;
  updated?: string;
  tags: string[];
  cover?: string;
  author?: string;
  category?: string;
};

const blogPostUrl = (slug: string) => `${SITE_ORIGIN}${BLOG.path}/${slug}`;

const publisherRef = () => ({ '@id': ORG_ID });

export function blogIndexMetadata(): Metadata {
  return {
    title: BLOG.title,
    description: BLOG.description,
    alternates: {
      canonical: BLOG.path,
      languages: Object.fromEntries(HREFLANGS.map((lang) => [lang, BLOG.path])),
      types: { 'application/rss+xml': `${BLOG.path}/rss.xml` },
    },
    robots: INDEXABLE_ROBOTS,
    openGraph: { url: BLOG.path, title: BLOG.title, description: BLOG.description },
    twitter: { title: BLOG.title, description: BLOG.description },
  };
}

export function blogPostMetadata(post: PostLike): Metadata {
  const url = `${BLOG.path}/${post.slug}`;
  const title = withBrand(post.metaTitle ?? post.title);
  const description = post.metaDescription ?? post.description;
  return {
    title,
    description,
    keywords: post.tags.length ? post.tags.join(', ') : undefined,
    alternates: { canonical: url, languages: Object.fromEntries(HREFLANGS.map((lang) => [lang, url])) },
    robots: INDEXABLE_ROBOTS,
    openGraph: {
      type: 'article',
      url,
      title,
      description,
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      tags: post.tags,
    },
    twitter: { title, description },
  };
}

export function blogIndexData(posts: PostLike[]): object {
  const url = SITE_ORIGIN + BLOG.path;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Blog',
        '@id': `${url}#blog`,
        url,
        name: `${SITE_NAME} Blog`,
        description: BLOG.description,
        inLanguage: 'en',
        publisher: publisherRef(),
        blogPost: posts.map((post) => ({
          '@type': 'BlogPosting',
          headline: post.title,
          url: blogPostUrl(post.slug),
          datePublished: post.date,
          dateModified: post.updated ?? post.date,
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: url },
        ],
      },
    ],
  };
}

export function blogPostData(post: PostLike): object {
  const url = blogPostUrl(post.slug);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': ORG_ID,
        name: SITE_NAME,
        url: `${SITE_ORIGIN}/`,
        logo: { '@type': 'ImageObject', url: `${SITE_ORIGIN}/icon-512.png`, width: 512, height: 512 },
        sameAs: SAME_AS,
      },
      {
        '@type': 'BlogPosting',
        '@id': `${url}#article`,
        headline: post.title,
        description: post.description,
        url,
        mainEntityOfPage: url,
        datePublished: post.date,
        dateModified: post.updated ?? post.date,
        inLanguage: 'en',
        keywords: post.tags.join(', '),
        image: [`${url}/opengraph-image`, ...(post.cover ? [SITE_ORIGIN + post.cover] : [])],
        articleSection: post.category,
        author: { '@type': 'Organization', name: post.author ?? `${SITE_NAME} Team`, url: `${SITE_ORIGIN}/` },
        publisher: publisherRef(),
        isPartOf: { '@id': `${SITE_ORIGIN}${BLOG.path}#blog` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: SITE_ORIGIN + BLOG.path },
          { '@type': 'ListItem', position: 3, name: post.title, item: url },
        ],
      },
    ],
  };
}

// --- Content pages (coliving guides, comparisons, glossary) -------------------

type ContentPage = {
  path: string;
  title: string;
  description: string;
  image?: string;
  /** Breadcrumb trail after the homepage, ending with this page. */
  crumbs: { name: string; path: string }[];
  faq?: FAQ[];
  /** A glossary entry is a DefinedTerm; everything else a WebPage. */
  term?: string;
  /** Pages this one lists, for hub pages (ItemList). */
  items?: { name: string; path: string }[];
};

export function contentPageMetadata(page: Pick<ContentPage, 'path' | 'title' | 'description' | 'image'>): Metadata {
  const title = withBrand(page.title);
  const images = page.image ? [{ url: page.image, width: 1600, height: 900 }] : undefined;
  return {
    title,
    description: page.description,
    alternates: { canonical: page.path, languages: Object.fromEntries(HREFLANGS.map((lang) => [lang, page.path])) },
    robots: INDEXABLE_ROBOTS,
    openGraph: { url: page.path, title, description: page.description, ...(images ? { images } : {}) },
    twitter: { title, description: page.description, ...(images ? { images: images.map((i) => i.url) } : {}) },
  };
}

export function contentPageData(page: ContentPage): object {
  const url = SITE_ORIGIN + page.path;
  const graph: object[] = [
    {
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: page.title,
      description: page.description,
      inLanguage: 'en',
      isPartOf: { '@id': WEBSITE_ID },
      publisher: publisherRef(),
      breadcrumb: { '@id': `${url}#breadcrumb` },
      ...(page.image ? { primaryImageOfPage: { '@type': 'ImageObject', url: SITE_ORIGIN + page.image } } : {}),
      about: page.term ? { '@id': `${url}#term` } : { '@id': PLACE_ID },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${SITE_ORIGIN}/` },
        ...page.crumbs.map((crumb, i) => ({ '@type': 'ListItem', position: i + 2, name: crumb.name, item: SITE_ORIGIN + crumb.path })),
      ],
    },
  ];
  if (page.term) {
    graph.push({
      '@type': 'DefinedTerm',
      '@id': `${url}#term`,
      name: page.term,
      description: page.description,
      url,
      inDefinedTermSet: { '@type': 'DefinedTermSet', name: `${SITE_NAME} Glossary`, url: `${SITE_ORIGIN}/glossary` },
    });
  }
  if (page.items?.length) {
    graph.push({
      '@type': 'ItemList',
      itemListElement: page.items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, url: SITE_ORIGIN + item.path })),
    });
  }
  if (page.faq?.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: page.faq.map((item) => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } })),
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}
