import { cacheLife, cacheTag } from 'next/cache';
import { postsService } from '@/features/posts/posts.service';
import type {
  PostDetail,
  PostListItem,
} from '@/features/posts/types/post.types';
import { tagsService, type TagWithUsage } from '@/features/tags/tags.service';
import { CACHE_TAGS, postTag } from './cache-tags';

/**
 * Cached read models — "use cache" wrappers around services.
 *
 * Rules of this layer:
 * - Async only, args must be serializable (they become part of the cache key).
 * - Always declare cacheLife explicitly (the docs recommendation) so the
 *   behavior is readable at the call site.
 * - Always assign cacheTag(s) so on-demand invalidation is possible.
 *
 * stale/revalidate/expire are seconds. This repo uses short values so the
 * caching behavior is observable while learning.
 */

/** Blog list page data — behaves like ISR: fresh after 60s. */
export async function getCachedPublishedPosts(query: {
  limit: number;
  offset: number;
}): Promise<{ items: PostListItem[]; total: number; cachedAt: number }> {
  'use cache';
  cacheLife({ stale: 30, revalidate: 60, expire: 300 });
  cacheTag(CACHE_TAGS.posts);
  const result = await postsService.listPublished({
    ...query,
    status: 'published',
  });
  // cachedAt proves the entry's age in the UI — re-render does not re-run this body.
  return { items: result.items, total: result.total, cachedAt: Date.now() };
}

/** Post detail — tagged per-slug so editing one post invalidates only it. */
export async function getCachedPostBySlug(
  slug: string,
): Promise<PostDetail | null> {
  'use cache';
  cacheLife({ stale: 30, revalidate: 60, expire: 300 });
  cacheTag(CACHE_TAGS.posts, postTag(slug));
  return postsService.getBySlug(slug);
}

/** Sidebar tags — invalidated via CACHE_TAGS.tags. */
export async function getCachedTagsWithUsage(): Promise<TagWithUsage[]> {
  'use cache';
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  cacheTag(CACHE_TAGS.tags);
  return tagsService.listWithUsage();
}
