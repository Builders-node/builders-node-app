import Link from 'next/link';
import type { BlogPostMeta } from '@/lib/blog';
import { colors, formatDate } from './format';

/** A post in a list: cover, topic, headline, summary, date. */
export function PostCard({ post, large = false }: { post: BlogPostMeta; large?: boolean }) {
  const href = `/blog/${post.slug}`;
  return (
    <article className={`group h-full ${large ? 'grid md:grid-cols-[1.15fr_1fr] gap-8 md:gap-12 items-center' : 'flex flex-col'}`}>
      <Link href={href} className="block overflow-hidden rounded-[12px]" aria-hidden="true" tabIndex={-1}>
        <img
          src={post.cover}
          alt={post.coverAlt}
          loading={large ? 'eager' : 'lazy'}
          decoding="async"
          className="w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          style={{ aspectRatio: large ? '16 / 10' : '3 / 2' }}
        />
      </Link>
      <div className={large ? '' : 'mt-5 flex flex-col flex-1'}>
        <p className="text-[11px] font-mono tracking-[0.14em] uppercase font-normal" style={{ color: colors.accentDark }}>
          {post.category}
        </p>
        <h2
          className={`mt-3 font-normal tracking-[-0.025em] leading-[1.12] ${large ? 'text-3xl md:text-5xl' : 'text-xl md:text-2xl'}`}
        >
          <Link href={href} className="transition-opacity group-hover:opacity-75" style={{ color: 'inherit' }}>
            {post.title}
          </Link>
        </h2>
        <p className={`mt-3 font-light leading-relaxed ${large ? 'text-base md:text-lg' : 'text-[15px]'}`} style={{ color: colors.muted }}>
          {post.description}
        </p>
        <p className={`text-xs tracking-[0.12em] uppercase ${large ? 'mt-6' : 'mt-auto pt-5'}`} style={{ color: colors.muted }}>
          <time dateTime={post.date}>{formatDate(post.date)}</time> · {post.readingMinutes} min read
        </p>
      </div>
    </article>
  );
}
