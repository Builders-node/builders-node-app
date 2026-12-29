import { SiteChrome } from '../_components/SiteChrome';
import { JsonLd } from '../_components/JsonLd';
import { PostCard } from './_components/PostCard';
import { BlogExplorer } from './_components/BlogExplorer';
import { BlogGuideCta } from './_components/BlogGuideCta';
import { colors } from './_components/format';
import { getAllPosts } from '@/lib/blog';
import { BLOG, blogIndexData, blogIndexMetadata } from '@/seo/site';

export const metadata = blogIndexMetadata();

export default function BlogIndex() {
  const posts = getAllPosts();
  const featured = posts.find((post) => post.featured) ?? posts[0];
  const rest = posts.filter((post) => post !== featured);

  return (
    <SiteChrome>
      <JsonLd data={blogIndexData(posts)} />
      <main>
        <header className="px-6 sm:px-10 md:px-12 pt-16 md:pt-24 pb-12 md:pb-16 border-b" style={{ borderColor: colors.border }}>
          <p className="text-xs tracking-[0.25em] uppercase mb-5" style={{ color: colors.muted }}>
            Builders Node Blog
          </p>
          <h1 className="text-5xl sm:text-6xl md:text-7xl font-light tracking-tight leading-[1.02] max-w-4xl">
            Coliving, Próspera and building abroad
          </h1>
          <p className="mt-6 text-lg md:text-xl font-light leading-relaxed max-w-2xl" style={{ color: colors.muted }}>
            {BLOG.description}
          </p>
        </header>

        {featured ? (
          <section aria-label="Featured" className="px-6 sm:px-10 md:px-12 py-14 md:py-20">
            <PostCard post={featured} large />
          </section>
        ) : null}

        {rest.length ? (
          <section aria-label="All posts" className="px-6 sm:px-10 md:px-12 pb-24 border-t pt-14" style={{ borderColor: colors.border }}>
            <h2 className="text-xs tracking-[0.25em] uppercase mb-6" style={{ color: colors.muted }}>
              Latest
            </h2>
            <BlogExplorer posts={rest}>
              {rest.map((post) => (
                <PostCard key={post.slug} post={post} />
              ))}
            </BlogExplorer>
          </section>
        ) : null}

        <BlogGuideCta />
      </main>
    </SiteChrome>
  );
}
