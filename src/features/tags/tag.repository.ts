import { count, desc, eq } from 'drizzle-orm';
import { db } from '@/server/db/client';
import { postTags, posts, tags } from '@/server/db/schema';

export const tagRepository = {
  /** Tags with published-post usage counts, for the blog sidebar. */
  async findWithUsage() {
    return db
      .select({
        id: tags.id,
        name: tags.name,
        slug: tags.slug,
        postCount: count(postTags.postId),
      })
      .from(tags)
      .leftJoin(postTags, eq(postTags.tagId, tags.id))
      .leftJoin(posts, eq(posts.id, postTags.postId))
      .where(eq(posts.status, 'published'))
      .groupBy(tags.id)
      .orderBy(desc(count(postTags.postId)));
  },
};
