import { asc, eq } from 'drizzle-orm';
import { db } from '@/server/db/client';
import { comments } from '@/server/db/schema';

export const commentRepository = {
  async findByPost(postId: string) {
    return db.query.comments.findMany({
      where: eq(comments.postId, postId),
      orderBy: [asc(comments.createdAt)],
      with: { author: { columns: { id: true, name: true, image: true } } },
    });
  },

  async add(
    postId: string,
    authorId: string,
    body: string,
    parentId?: string | null,
  ) {
    const [row] = await db
      .insert(comments)
      .values({ postId, authorId, body, parentId: parentId ?? null })
      .returning({ id: comments.id });
    return row;
  },
};
