import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteChrome } from '../../_components/SiteChrome';
import { JsonLd } from '../../_components/JsonLd';
import { PostCard } from '../_components/PostCard';
import { TableOfContents } from '../_components/TableOfContents';
import { ShareButtons } from '../_components/ShareButtons';
import { BlogGuideCta } from '../_components/BlogGuideCta';
import { colors, formatDate } from '../_components/format';
import { getAllPosts, getPost } from '@/lib/blog';
import { BLOG, SITE_ORIGIN, blogPostData, blogPostMetadata } from '@/seo/site';
import { LinkGrid } from '../../_components/LandingPage';
import { AUDIENCE_LINKS, COMPARE_LINKS, COUNTRY_LINKS, GLOSSARY_LINKS } from '@/seo/links';
import '../blog.css';

type Props = { params: Promise<{ slug: string }> };

// Every post is built ahead of time.
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  return post ? blogPostMetadata(post) : {};
}

function ApplyCard() {
  return (
    <div className="rounded-2xl p-6" style={{ background: 'linear-gradient(135deg, hsl(16 90% 45%), hsl(25 100% 50%))', color: '#fff' }}>
      <p className="text-lg font-light leading-snug">Coliving in Próspera for $999/month</p>
      <p className="mt-2 text-sm font-light opacity-90">Your own apartment, coworking, pool and gym. Stays of 1+ month.</p>
      <Link
        href="/apply"
        className="mt-5 inline-block rounded-full px-5 py-2.5 text-[11px] tracking-[0.2em] uppercase font-semibold transition-transform hover:scale-105"
        style={{ backgroundColor: 'hsl(0 0% 10%)', color: '#fff' }}
      >
        Apply
      </Link>
    </div>
  );
}

/** Landing pages that fit each topic, linked under every post. */
const EXPLORE: Record<string, typeof AUDIENCE_LINKS> = {
  Coliving: [...AUDIENCE_LINKS, GLOSSARY_LINKS[0], COUNTRY_LINKS[0]],
  Travel: [...COUNTRY_LINKS, ...COMPARE_LINKS.slice(0, 5)],
  'Próspera': [...GLOSSARY_LINKS.slice(1), AUDIENCE_LINKS[0], AUDIENCE_LINKS[3]],
};

export default async function BlogPostPage({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const all = getAllPosts();
  // Same topic first, then the newest.
  const related = [
    ...all.filter((other) => other.slug !== post.slug && other.category === post.category),
    ...all.filter((other) => other.slug !== post.slug && other.category !== post.category),
  ].slice(0, 3);
  const url = `${SITE_ORIGIN}${BLOG.path}/${post.slug}`;

  return (
    <SiteChrome>
      <JsonLd data={blogPostData(post)} />
      <main>
        <article>
          <header className="px-6 sm:px-10 md:px-12 pt-10 md:pt-14">
            <nav aria-label="Breadcrumb" className="text-xs tracking-[0.15em] uppercase" style={{ color: colors.muted }}>
              <ol className="flex flex-wrap items-center gap-2 list-none p-0 m-0">
                <li><Link href="/" style={{ color: 'inherit' }}>Home</Link></li>
                <li aria-hidden="true">/</li>
                <li><Link href={BLOG.path} style={{ color: 'inherit' }}>Blog</Link></li>
                <li aria-hidden="true">/</li>
                <li style={{ color: colors.accentDark }}>{post.category}</li>
              </ol>
            </nav>

            <div className="max-w-4xl">
              <h1 className="mt-8 text-4xl sm:text-5xl md:text-6xl font-light tracking-tight leading-[1.05]">{post.title}</h1>
              <p className="mt-6 text-lg md:text-xl font-light leading-relaxed max-w-3xl" style={{ color: colors.muted }}>
                {post.description}
              </p>
              <div className="mt-8 flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full" style={{ backgroundColor: colors.text }}>
                  <img src="/terminus-logo-small.svg" alt="" className="h-4 w-4" style={{ filter: 'brightness(0) invert(1)' }} />
                </span>
                <div className="text-sm leading-tight">
                  <p className="font-medium">{post.author}</p>
                  <p className="mt-1" style={{ color: colors.muted }}>
                    <time dateTime={post.date}>{formatDate(post.date)}</time>
                    {post.updated && post.updated !== post.date ? (
                      <> · Updated <time dateTime={post.updated}>{formatDate(post.updated)}</time></>
                    ) : null}
                    {' · '}
                    {post.readingMinutes} min read
                  </p>
                </div>
              </div>
            </div>

            <img
              src={post.cover}
              alt={post.coverAlt}
              className="mt-10 md:mt-14 w-full rounded-2xl object-cover"
              style={{ aspectRatio: '21 / 9' }}
              fetchPriority="high"
            />
          </header>

          <div className="px-6 sm:px-10 md:px-12 mt-12 md:mt-16 grid gap-12 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-20">
            <div className="min-w-0 max-w-3xl">
              {post.headings.length > 1 ? (
                <details className="lg:hidden mb-10 rounded-xl border p-5" style={{ borderColor: colors.border }}>
                  <summary className="cursor-pointer text-sm font-medium">On this page</summary>
                  <ol className="mt-4 space-y-2 text-sm list-none p-0">
                    {post.headings.map((heading) => (
                      <li key={heading.id}>
                        <a href={`#${heading.id}`} style={{ color: colors.muted }}>{heading.text}</a>
                      </li>
                    ))}
                  </ol>
                </details>
              ) : null}

              <div className="blog-prose prose prose-lg max-w-none" dangerouslySetInnerHTML={{ __html: post.html }} />

              {post.tags.length ? (
                <ul className="mt-14 flex flex-wrap gap-2 list-none p-0" aria-label="Topics">
                  {post.tags.map((tag) => (
                    <li key={tag} className="rounded-full px-3 py-1 text-xs" style={{ border: `1px solid ${colors.border}`, color: colors.muted }}>
                      {tag}
                    </li>
                  ))}
                </ul>
              ) : null}

              <div className="mt-10 flex flex-wrap items-center justify-between gap-6 border-t pt-8" style={{ borderColor: colors.border }}>
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full" style={{ backgroundColor: colors.text }}>
                    <img src="/terminus-logo-small.svg" alt="" className="h-5 w-5" style={{ filter: 'brightness(0) invert(1)' }} />
                  </span>
                  <div>
                    <p className="text-xs tracking-[0.15em] uppercase" style={{ color: colors.muted }}>Written by</p>
                    <p className="font-medium">{post.author}</p>
                  </div>
                </div>
                <ShareButtons url={url} title={post.title} />
              </div>

              <div className="mt-12 lg:hidden">
                <ApplyCard />
              </div>
            </div>

            <aside className="hidden lg:block">
              <div className="sticky space-y-10" style={{ top: 100 }}>
                {post.headings.length > 1 ? <TableOfContents headings={post.headings} /> : null}
                <ShareButtons url={url} title={post.title} />
                <ApplyCard />
              </div>
            </aside>
          </div>
        </article>

        {related.length ? (
          <section className="px-6 sm:px-10 md:px-12 mt-24 border-t pt-14 pb-24" style={{ borderColor: colors.border }} aria-label="Keep reading">
            <div className="flex items-end justify-between gap-6">
              <h2 className="text-3xl md:text-4xl font-light tracking-tight">Keep reading</h2>
              <Link href={BLOG.path} className="text-sm font-medium hover:opacity-70" style={{ color: colors.text }}>
                All posts →
              </Link>
            </div>
            <div className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((other) => (
                <PostCard key={other.slug} post={other} />
              ))}
            </div>
          </section>
        ) : null}

        <LinkGrid title="Explore" links={(EXPLORE[post.category] ?? AUDIENCE_LINKS).slice(0, 9)} />

        <BlogGuideCta />
      </main>
    </SiteChrome>
  );
}
