import { and, count, desc, eq, isNull } from 'drizzle-orm';
import { db } from '@/server/db/client';
import { posts } from '@/server/db/schema';
import type { PostListItem } from './types/post.types';

/**
 * The ONLY layer that talks to Drizzle for posts. Repositories contain data
 * access, never business rules — those live in posts.service.ts.
 */

type ListRow = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImageUrl: string | null;
  status: 'draft' | 'published' | 'archived';
  publishedAt: Date | null;
  viewCount: number;
  author: { id: string; name: string | null; image: string | null } | null;
  postTags: { tag: { id: string; name: string; slug: string } }[];
};

function toListItem(row: ListRow): PostListItem {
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
  };
}

export const postRepository = {
  /** Published, not soft-deleted, newest first. */
  async findPublished(options: {
    limit: number;
    offset: number;
  }): Promise<PostListItem[]> {
    const rows = (await db.query.posts.findMany({
      columns: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        coverImageUrl: true,
        status: true,
        publishedAt: true,
        viewCount: true,
      },
      where: and(eq(posts.status, 'published'), isNull(posts.deletedAt)),
      orderBy: [desc(posts.publishedAt)],
      limit: options.limit,
      offset: options.offset,
      with: {
        author: { columns: { id: true, name: true, image: true } },
        postTags: {
          with: { tag: { columns: { id: true, name: true, slug: true } } },
        },
      },
    })) as ListRow[];
    return rows.map(toListItem);
  },

  async countPublished(): Promise<number> {
    const [row] = await db
      .select({ value: count() })
      .from(posts)
      .where(and(eq(posts.status, 'published'), isNull(posts.deletedAt)));
    return row?.value ?? 0;
  },

  /** Any non-deleted post by slug (service decides visibility rules). */
  async findBySlug(slug: string) {
    const row = await db.query.posts.findFirst({
      where: and(eq(posts.slug, slug), isNull(posts.deletedAt)),
      with: {
        author: { columns: { id: true, name: true, image: true } },
        postTags: {
          with: { tag: { columns: { id: true, name: true, slug: true } } },
        },
      },
    });
    return row ?? null;
  },
};
