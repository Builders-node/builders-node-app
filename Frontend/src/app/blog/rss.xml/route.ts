import { getAllPosts } from '@/lib/blog';
import { BLOG, SITE_NAME, SITE_ORIGIN } from '@/seo/site';

/** /blog/rss.xml — the blog as an RSS feed, for readers and aggregators. */
export const dynamic = 'force-static';

const esc = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function GET() {
  const posts = getAllPosts();
  const items = posts
    .map((post) => {
      const url = `${SITE_ORIGIN}${BLOG.path}/${post.slug}`;
      return `    <item>
      <title>${esc(post.title)}</title>
      <link>${url}</link>
      <guid>${url}</guid>
      <description>${esc(post.description)}</description>
      <pubDate>${new Date(`${post.date}T12:00:00Z`).toUTCString()}</pubDate>
    </item>`;
    })
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${esc(`${SITE_NAME} Blog`)}</title>
    <link>${SITE_ORIGIN}${BLOG.path}</link>
    <description>${esc(BLOG.description)}</description>
    <language>en</language>
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
