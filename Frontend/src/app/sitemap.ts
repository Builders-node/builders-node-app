import type { MetadataRoute } from 'next';
import { getAllPosts } from '@/lib/blog';
import { COMPANY_PAGES } from '@/seo/pages';
import { HUB_PAGES, LANDINGS, landingPath } from '@/seo/landings';
import { BLOG, OG_IMAGE, ROUTES, SITE_ORIGIN, type PublicRoute } from '@/seo/site';

/** /sitemap.xml — every indexable page, built from the same metadata as the pages. */
export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts();
  const latestPost = posts[0]?.updated ?? posts[0]?.date;
  const now = new Date();

  const pages: MetadataRoute.Sitemap = (Object.keys(ROUTES) as PublicRoute[]).map((route) => ({
    url: SITE_ORIGIN + ROUTES[route].path,
    lastModified: now,
    changeFrequency: ROUTES[route].sitemapChangefreq as 'weekly' | 'monthly',
    priority: Number(ROUTES[route].sitemapPriority),
    ...(route === 'landing' ? { images: [OG_IMAGE] } : {}),
  }));

  return [
    ...pages,
    {
      url: SITE_ORIGIN + BLOG.path,
      lastModified: latestPost ? new Date(latestPost) : now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    ...posts.map((post) => ({
      url: `${SITE_ORIGIN}${BLOG.path}/${post.slug}`,
      lastModified: new Date(post.updated ?? post.date),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    ...Object.values(COMPANY_PAGES).map((page) => ({
      url: SITE_ORIGIN + page.path,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: page.path === '/contact' ? 0.5 : 0.8,
    })),
    ...Object.values(HUB_PAGES).map((hub) => ({
      url: SITE_ORIGIN + hub.path,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
    ...LANDINGS.map((page) => ({
      url: SITE_ORIGIN + landingPath(page),
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: page.kind === 'glossary' ? 0.6 : 0.7,
      images: [SITE_ORIGIN + page.cover],
    })),
    { url: `${SITE_ORIGIN}/privacy.html`, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${SITE_ORIGIN}/terms.html`, changeFrequency: 'yearly', priority: 0.2 },
  ];
}
