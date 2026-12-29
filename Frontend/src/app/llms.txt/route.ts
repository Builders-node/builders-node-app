import { getAllPosts } from '@/lib/blog';
import { MAIN_FAQ } from '@/components/MainFaq';
import { COMPANY_PAGES } from '@/seo/pages';
import { HUB_PAGES, landingPath, landingsOf, type LandingKind } from '@/seo/landings';
import { BLOG, CONTACT_EMAIL, ROUTES, SAME_AS, SITE_NAME, SITE_ORIGIN, type PublicRoute } from '@/seo/site';

/** /llms.txt (https://llmstxt.org): the site in brief, for AI assistants. */
export const dynamic = 'force-static';

export function GET() {
  const posts = getAllPosts();
  const lines = [
    `# ${SITE_NAME}`,
    '',
    `> ${ROUTES.landing.description}`,
    '',
    '## Pages',
    '',
    ...(Object.keys(ROUTES) as PublicRoute[]).map(
      (route) => `- [${ROUTES[route].title}](${SITE_ORIGIN}${ROUTES[route].path}): ${ROUTES[route].description}`,
    ),
    ...Object.values(COMPANY_PAGES).map((page) => `- [${page.h1}](${SITE_ORIGIN}${page.path}): ${page.description}`),
    '',
    '## Blog',
    '',
    `- [Blog](${SITE_ORIGIN}${BLOG.path}): ${BLOG.description}`,
    ...posts.map((post) => `- [${post.title}](${SITE_ORIGIN}${BLOG.path}/${post.slug}): ${post.description}`),
    '',
    ...([
      ['Coliving guides', 'audience'],
      ['Getting here from your country', 'country'],
      ['Roatán compared', 'compare'],
      ['Glossary', 'glossary'],
    ] as [string, LandingKind][]).flatMap(([heading, kind]) => [
      `## ${heading}`,
      '',
      ...landingsOf(kind).map((page) => `- [${page.h1}](${SITE_ORIGIN}${landingPath(page)}): ${page.description}`),
      '',
    ]),
    ...Object.values(HUB_PAGES).map((hub) => `- [${hub.h1}](${SITE_ORIGIN}${hub.path}): ${hub.description}`),
    '',
    '## FAQ',
    '',
    ...MAIN_FAQ.flatMap((item) => [`### ${item.q}`, '', item.a, '']),
    '## Contact',
    '',
    `- Email: ${CONTACT_EMAIL}`,
    ...SAME_AS.map((url) => `- ${url}`),
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
