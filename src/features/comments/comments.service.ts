import { commentRepository } from './comment.repository';

export type CommentItem = {
  id: string;
  body: string;
  createdAt: Date;
  parentId: string | null;
  author: { id: string; name: string | null; image: string | null };
};

export const commentsService = {
  /** Deliberately UNCACHED — consumed inside <Suspense> as a dynamic hole. */
  async listForPost(postId: string): Promise<CommentItem[]> {
    const rows = await commentRepository.findByPost(postId);
    return rows.map((row) => ({
      id: row.id,
      body: row.body,
      createdAt: row.createdAt,
      parentId: row.parentId,
      author: row.author,
    }));
  },
};
