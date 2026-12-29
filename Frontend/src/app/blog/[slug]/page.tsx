import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteChrome } from '../../_components/SiteChrome';
import { JsonLd } from '../../_components/JsonLd';
import { getAllPosts, getPost } from '@/lib/blog';
import { BLOG, blogPostData, blogPostMetadata } from '@/seo/site';

const textMuted = 'hsl(0 0% 45%)';
const borderLight = 'hsl(0 0% 10% / 0.12)';
const accent = '#EA5404';

type Props = { params: Promise<{ slug: string }> };

// Every post is built ahead of time; an unknown slug is a real 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  return post ? blogPostMetadata(post) : {};
}

function formatDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}

export default async function BlogPostPage({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const more = getAllPosts().filter((other) => other.slug !== post.slug).slice(0, 3);

  return (
    <SiteChrome>
      <JsonLd data={blogPostData(post)} />
      <main className="px-6 sm:px-10 md:px-12 pt-12 md:pt-16 pb-24">
        <nav aria-label="Breadcrumb" className="text-xs tracking-[0.15em] uppercase" style={{ color: textMuted }}>
          <Link href="/" style={{ color: 'inherit' }}>Builders Node</Link>
          {' / '}
          <Link href={BLOG.path} style={{ color: 'inherit' }}>Blog</Link>
        </nav>

        <article className="mt-10 max-w-3xl">
          <header>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-light tracking-tight leading-[1.05]">{post.title}</h1>
            <p className="mt-6 text-lg md:text-xl font-light leading-relaxed" style={{ color: textMuted }}>
              {post.description}
            </p>
            <p className="mt-6 text-xs tracking-[0.15em] uppercase" style={{ color: textMuted }}>
              <time dateTime={post.date}>{formatDate(post.date)}</time>
              {post.updated && post.updated !== post.date ? (
                <> · Updated <time dateTime={post.updated}>{formatDate(post.updated)}</time></>
              ) : null}
              {' · '}
              {post.readingMinutes} min read
            </p>
          </header>

          {post.headings.length > 2 ? (
            <nav aria-label="Contents" className="mt-10 border-l-2 pl-5" style={{ borderColor: accent }}>
              <p className="text-xs tracking-[0.2em] uppercase mb-3" style={{ color: textMuted }}>In this guide</p>
              <ol className="space-y-2 text-sm list-none p-0 m-0">
                {post.headings.map((heading) => (
                  <li key={heading.id}>
                    <a href={`#${heading.id}`} className="hover:opacity-70" style={{ color: 'inherit' }}>{heading.text}</a>
                  </li>
                ))}
              </ol>
            </nav>
          ) : null}

          <div
            className="prose prose-lg mt-12 max-w-none prose-headings:font-light prose-headings:tracking-tight prose-a:text-[#C2410C] prose-strong:font-semibold"
            dangerouslySetInnerHTML={{ __html: post.html }}
          />

          <aside className="mt-16 rounded-2xl p-8 md:p-10" style={{ background: 'linear-gradient(135deg, hsl(16 90% 45%), hsl(25 100% 50%))', color: '#fff' }}>
            <p className="text-2xl md:text-3xl font-light tracking-tight">Coliving in Próspera for $999/month</p>
            <p className="mt-3 font-light opacity-90">
              Your own apartment, coworking, pool and gym, and a community of founders. Stays of 1+ month.
            </p>
            <Link
              href="/apply"
              className="mt-6 inline-block rounded-full px-7 py-3.5 text-xs tracking-[0.25em] uppercase font-semibold transition-transform hover:scale-105"
              style={{ backgroundColor: 'hsl(0 0% 10%)', color: '#fff' }}
            >
              Apply
            </Link>
          </aside>
        </article>

        {more.length ? (
          <section className="mt-20 max-w-3xl border-t pt-10" style={{ borderColor: borderLight }}>
            <h2 className="text-xs tracking-[0.25em] uppercase" style={{ color: textMuted }}>More from the blog</h2>
            <ul className="mt-6 space-y-6 list-none p-0">
              {more.map((other) => (
                <li key={other.slug}>
                  <Link href={`${BLOG.path}/${other.slug}`} className="text-xl font-light tracking-tight hover:opacity-70" style={{ color: 'inherit' }}>
                    {other.title}
                  </Link>
                  <p className="mt-1 text-sm" style={{ color: textMuted }}>{other.description}</p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </main>
    </SiteChrome>
  );
}
