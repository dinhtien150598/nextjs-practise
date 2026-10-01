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
};
