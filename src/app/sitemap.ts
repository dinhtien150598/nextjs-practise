import type { MetadataRoute } from 'next';
import { publicEnv } from '@/lib/env/public';
import { getCachedPublishedPosts } from '@/server/cache/cached-queries';

/**
 * sitemap.xml generated at build through the cached read model (cacheComponents:
 * uncached DB reads would need Suspense/blocking — "use cache" prerenders).
 * New posts appear after the next build/revalidate + rebuild cycle.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = publicEnv.NEXT_PUBLIC_APP_URL;
  const { items } = await getCachedPublishedPosts({ limit: 100, offset: 0 });

  return [
    { url: base, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/blog`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/demos`, changeFrequency: 'monthly', priority: 0.7 },
    ...items.map((post) => ({
      url: `${base}/blog/${post.slug}`,
      lastModified: post.publishedAt ?? undefined,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
  ];
}
