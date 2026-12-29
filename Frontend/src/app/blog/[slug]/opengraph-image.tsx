import fs from 'node:fs';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { getAllPosts, getPost } from '@/lib/blog';

/** The share card for a post: its cover photo, darkened, with the headline. */
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Builders Node blog';
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

function coverDataUrl(cover: string): string | null {
  const file = path.join(process.cwd(), 'public', cover.replace(/^\//, ''));
  if (!/\.(jpe?g|png)$/i.test(file) || !fs.existsSync(file)) return null;
  const type = /\.png$/i.test(file) ? 'image/png' : 'image/jpeg';
  return `data:${type};base64,${fs.readFileSync(file).toString('base64')}`;
}

export default async function OgImage({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  const title = post?.title ?? 'Builders Node Blog';
  const cover = post ? coverDataUrl(post.cover) : null;

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', backgroundColor: '#1a1a1a' }}>
        {cover ? (
          <img src={cover} alt="" width={1200} height={630} style={{ position: 'absolute', inset: 0, objectFit: 'cover', width: 1200, height: 630 }} />
        ) : null}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            background: 'linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.55) 45%, rgba(0,0,0,0.88) 100%)',
          }}
        />
        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 64, width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: '#EA5404' }} />
            <div style={{ color: '#fff', fontSize: 26, letterSpacing: 4, textTransform: 'uppercase' }}>
              {`Builders Node · ${post?.category ?? 'Blog'}`}
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ color: '#fff', fontSize: title.length > 70 ? 54 : 64, lineHeight: 1.08, letterSpacing: -1.5, maxWidth: 1040 }}>
              {title}
            </div>
            <div style={{ marginTop: 28, color: 'rgba(255,255,255,0.75)', fontSize: 26 }}>
              buildersnode.com/blog
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
