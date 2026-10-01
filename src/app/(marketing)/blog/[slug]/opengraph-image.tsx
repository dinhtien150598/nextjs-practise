import { ImageResponse } from 'next/og';
import { getCachedPostBySlug } from '@/server/cache/cached-queries';

/**
 * Dynamic OG image (P9) — next/og ImageResponse, rendered AT BUILD for the
 * static params (generateStaticParams upstream) and on-demand for new slugs.
 * Async params: same Promise contract as pages (Next 16 gotcha).
 *
 * The file convention wires this into the page's metadata automatically —
 * view-source on /blog/[slug] shows og:image pointing here.
 */
export const alt = '{title} · NextJsPractise';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OgImage({ params }: PageProps<'/blog/[slug]'>) {
  const { slug } = await params;
  const post = await getCachedPostBySlug(slug);

  const title = post?.title ?? 'NextJsPractise';
  const author = post?.author?.name ?? 'NextJsPractise';

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: 'linear-gradient(135deg, #0a0a0a 0%, #1e1b4b 100%)',
        color: '#fafafa',
        padding: '64px',
        fontFamily: 'sans-serif',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          fontSize: 28,
          color: '#a5b4fc',
        }}
      >
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            background: '#6366f1',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 26,
            color: 'white',
          }}
        >
          N
        </div>
        NextJsPractise
      </div>

      <div
        style={{
          display: 'flex',
          fontSize: 64,
          fontWeight: 700,
          lineHeight: 1.15,
          maxWidth: 1000,
        }}
      >
        {title}
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: 26,
          color: '#a1a1aa',
        }}
      >
        <div style={{ display: 'flex' }}>{author}</div>
        <div style={{ display: 'flex' }}>blog.nextjspractise.dev</div>
      </div>
    </div>,
    size,
  );
}
