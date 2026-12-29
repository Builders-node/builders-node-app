'use client';

import { useMemo, useState } from 'react';
import type { BlogPostMeta } from '@/lib/blog';
import { colors } from './format';

/**
 * The topic filter over the post grid. All posts are in the server HTML (for
 * crawlers); the filter only hides cards on the client.
 */
export function BlogExplorer({ posts, children }: { posts: BlogPostMeta[]; children: React.ReactNode[] }) {
  const categories = useMemo(() => ['All', ...Array.from(new Set(posts.map((post) => post.category)))], [posts]);
  const [active, setActive] = useState('All');

  return (
    <>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Topics">
        {categories.map((category) => {
          const selected = category === active;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActive(category)}
              className="rounded-full px-4 py-2 text-sm transition-colors"
              style={{
                border: `1px solid ${selected ? colors.text : colors.border}`,
                backgroundColor: selected ? colors.text : 'transparent',
                color: selected ? '#fff' : colors.text,
                cursor: 'pointer',
              }}
            >
              {category}
            </button>
          );
        })}
      </div>
      <div className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post, index) =>
          active === 'All' || post.category === active ? <div key={post.slug}>{children[index]}</div> : null,
        )}
      </div>
    </>
  );
}
