import { cache } from 'react';
import { postRepository } from './post.repository';
import type { ListPostsQuery } from './schemas/post.schema';
import type { PostDetail, PostListItem } from './types/post.types';

/**
 * Business rules for posts. Takes DTO-shaped queries, returns DTOs,
 * delegates persistence to the repository. Cache wrappers (server/cache)
 * sit ON TOP of these functions, so rules always run regardless of cache hit.
 */

export type PostListResult = {
  items: PostListItem[];
  total: number;
  limit: number;
  offset: number;
};

export const postsService = {
  async listPublished(query: ListPostsQuery): Promise<PostListResult> {
    const [items, total] = await Promise.all([
      postRepository.findPublished({
        limit: query.limit,
        offset: query.offset,
      }),
      postRepository.countPublished(),
    ]);
    return { items, total, limit: query.limit, offset: query.offset };
  },

  /**
   * Per-request memoization with React.cache(): calling this multiple times
   * in one render pass (page + generateMetadata + layout) hits the DB once.
   * NOT a cross-request cache — that's what "use cache" (server/cache) is for.
   *
   * Authorization rule (P5): only published posts are public. Drafts/archived
   * resolve to null UNLESS viewer is the author or an admin — the "use cache"
   * wrapper (server/cache) calls this WITHOUT a viewer, so cached reads can
   * never leak drafts; authorized previews pass the session user explicitly.
   */
  getBySlug: cache(
    async (
      slug: string,
      viewer?: { id: string; role: string },
    ): Promise<PostDetail | null> => {
      const row = await postRepository.findBySlug(slug);
      if (!row) return null;
      const canSee =
        row.status === 'published' ||
        (viewer !== undefined &&
          (viewer.role === 'admin' || row.author?.id === viewer.id));
      if (!canSee) return null;
      return {
        id: row.id,
        title: row.title,
        slug: row.slug,
        excerpt: row.excerpt,
        coverImageUrl: row.coverImageUrl,
        status: row.status,
        publishedAt: row.publishedAt,
        viewCount: row.viewCount,
        author: row.author,
        tags: row.postTags.map((pt) => pt.tag),
        content: row.content,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      };
    },
  ),
};
