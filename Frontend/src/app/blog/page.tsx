import Link from 'next/link';
import { SiteChrome } from '../_components/SiteChrome';
import { JsonLd } from '../_components/JsonLd';
import { getAllPosts } from '@/lib/blog';
import { BLOG, blogIndexData, blogIndexMetadata } from '@/seo/site';

export const metadata = blogIndexMetadata();

const textMuted = 'hsl(0 0% 45%)';
const borderLight = 'hsl(0 0% 10% / 0.12)';

function formatDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}

export default function BlogIndex() {
  const posts = getAllPosts();
  return (
    <SiteChrome>
      <JsonLd data={blogIndexData(posts)} />
      <main className="px-6 sm:px-10 md:px-12 pt-16 md:pt-24 pb-24">
        <div className="max-w-4xl">
          <p className="text-xs tracking-[0.25em] uppercase mb-5" style={{ color: textMuted }}>
            Blog
          </p>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-light tracking-tight leading-[1.05]">
            Coliving, Próspera and building abroad
          </h1>
          <p className="mt-6 text-base md:text-lg font-light leading-relaxed max-w-2xl" style={{ color: textMuted }}>
            {BLOG.description}
          </p>
        </div>

        <ul className="mt-16 max-w-4xl list-none p-0">
          {posts.map((post) => (
            <li key={post.slug} className="border-t py-10" style={{ borderColor: borderLight }}>
              <article>
                <p className="text-xs tracking-[0.15em] uppercase" style={{ color: textMuted }}>
                  <time dateTime={post.date}>{formatDate(post.date)}</time> · {post.readingMinutes} min read
                </p>
                <h2 className="mt-3 text-2xl md:text-3xl font-light tracking-tight">
                  <Link href={`${BLOG.path}/${post.slug}`} className="hover:opacity-70 transition-opacity" style={{ color: 'inherit' }}>
                    {post.title}
                  </Link>
                </h2>
                <p className="mt-3 text-base font-light leading-relaxed max-w-2xl" style={{ color: textMuted }}>
                  {post.description}
                </p>
              </article>
            </li>
          ))}
        </ul>
      </main>
    </SiteChrome>
  );
}
