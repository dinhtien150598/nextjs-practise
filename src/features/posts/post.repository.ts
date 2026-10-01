import { and, count, desc, eq, isNull, lt, or } from 'drizzle-orm';
import { db } from '@/server/db/client';
import { postLikes, posts, postTags } from '@/server/db/schema';
import type { PostListItem } from './types/post.types';

/**
 * Who is performing a mutation / scoping a dashboard read. Actions build it
 * from the Better Auth session — repositories never import auth themselves.
 */
export type PostActor = { id: string; role: string };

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

  /**
   * Keyset (cursor) pagination over (published_at, id) DESC — stable under
   * inserts/deletes, unlike OFFSET which shifts rows between pages. Fetches
   * limit+1 rows so `hasMore` needs no extra COUNT query.
   */
  async findPublishedCursor(options: {
    limit: number;
    cursor?: { publishedAt: Date; id: string };
  }): Promise<{ items: PostListItem[]; hasMore: boolean }> {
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
      where: and(
        eq(posts.status, 'published'),
        isNull(posts.deletedAt),
        options.cursor
          ? or(
              lt(posts.publishedAt, options.cursor.publishedAt),
              and(
                eq(posts.publishedAt, options.cursor.publishedAt),
                lt(posts.id, options.cursor.id),
              ),
            )
          : undefined,
      ),
      orderBy: [desc(posts.publishedAt), desc(posts.id)],
      limit: options.limit + 1,
      with: {
        author: { columns: { id: true, name: true, image: true } },
        postTags: {
          with: { tag: { columns: { id: true, name: true, slug: true } } },
        },
      },
    })) as ListRow[];

    const hasMore = rows.length > options.limit;
    const items = (hasMore ? rows.slice(0, options.limit) : rows).map(
      toListItem,
    );
    return { items, hasMore };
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

  /**
   * Dashboard table: admins see every post, plain authors only their own
   * (ownership scoping at the query level — never filter in JS afterwards).
   */
  async findAllForAuthor(actor: PostActor): Promise<PostListItem[]> {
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
        updatedAt: true,
      },
      where:
        actor.role === 'admin'
          ? isNull(posts.deletedAt)
          : and(isNull(posts.deletedAt), eq(posts.authorId, actor.id)),
      orderBy: [desc(posts.updatedAt)],
      with: {
        author: { columns: { id: true, name: true, image: true } },
        postTags: {
          with: { tag: { columns: { id: true, name: true, slug: true } } },
        },
      },
    })) as ListRow[];
    return rows.map(toListItem);
  },

  /** Full row by id — used by the edit form. */
  async findById(id: string) {
    const row = await db.query.posts.findFirst({
      where: and(eq(posts.id, id), isNull(posts.deletedAt)),
      with: {
        postTags: {
          with: { tag: { columns: { id: true, name: true, slug: true } } },
        },
      },
    });
    return row ?? null;
  },

  /**
   * Insert post + tag links atomically — the db.transaction demo.
   * If any tagId is invalid, the FK violation rolls back the post insert too.
   */
  async createWithTags(
    input: {
      title: string;
      slug: string;
      excerpt?: string;
      content: string;
      status: 'draft' | 'published' | 'archived';
    },
    authorId: string,
    tagIds: string[],
  ): Promise<string> {
    return db.transaction(async (tx) => {
      const [post] = await tx
        .insert(posts)
        .values({
          ...input,
          authorId,
          publishedAt: input.status === 'published' ? new Date() : null,
        })
        .returning({ id: posts.id });

      if (tagIds.length > 0) {
        await tx
          .insert(postTags)
          .values(tagIds.map((tagId) => ({ postId: post.id, tagId })));
      }
      return post.id;
    });
  },

  async update(
    id: string,
    input: {
      title: string;
      slug: string;
      excerpt?: string;
      content: string;
      status: 'draft' | 'published' | 'archived';
    },
    tagIds: string[],
    actor: PostActor,
  ): Promise<void> {
    await db.transaction(async (tx) => {
      await tx
        .update(posts)
        .set({
          ...input,
          updatedAt: new Date(),
          publishedAt: input.status === 'published' ? new Date() : null,
        })
        .where(
          and(
            eq(posts.id, id),
            // Non-admins can only touch their own rows — the WHERE does it.
            actor.role === 'admin' ? undefined : eq(posts.authorId, actor.id),
          ),
        );
      // Replace-strategy for tags: simpler than diffing, fine at ≤3 tags.
      await tx.delete(postTags).where(eq(postTags.postId, id));
      if (tagIds.length > 0) {
        await tx
          .insert(postTags)
          .values(tagIds.map((tagId) => ({ postId: id, tagId })));
      }
    });
  },

  /** Soft delete — row stays for auditing, queries filter it out. */
  async softDelete(id: string, actor: PostActor): Promise<void> {
    await db
      .update(posts)
      .set({ deletedAt: new Date() })
      .where(
        and(
          eq(posts.id, id),
          actor.role === 'admin' ? undefined : eq(posts.authorId, actor.id),
        ),
      );
  },

  /** Idempotent toggle backed by the composite-PK likes table. */
  async toggleLike(
    postId: string,
    userId: string,
  ): Promise<{ liked: boolean; count: number }> {
    return db.transaction(async (tx) => {
      const existing = await tx
        .select({ postId: postLikes.postId })
        .from(postLikes)
        .where(and(eq(postLikes.postId, postId), eq(postLikes.userId, userId)));

      if (existing.length > 0) {
        await tx
          .delete(postLikes)
          .where(
            and(eq(postLikes.postId, postId), eq(postLikes.userId, userId)),
          );
      } else {
        await tx.insert(postLikes).values({ postId, userId });
      }

      const [countRow] = await tx
        .select({ value: count() })
        .from(postLikes)
        .where(eq(postLikes.postId, postId));
      return { liked: existing.length === 0, count: countRow?.value ?? 0 };
    });
  },

  async countLikes(postId: string): Promise<number> {
    const [row] = await db
      .select({ value: count() })
      .from(postLikes)
      .where(eq(postLikes.postId, postId));
    return row?.value ?? 0;
  },

  async hasLiked(postId: string, userId: string): Promise<boolean> {
    const rows = await db
      .select({ postId: postLikes.postId })
      .from(postLikes)
      .where(and(eq(postLikes.postId, postId), eq(postLikes.userId, userId)));
    return rows.length > 0;
  },
};
