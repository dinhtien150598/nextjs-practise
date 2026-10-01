import { z } from 'zod';

/**
 * Shared zod schemas for the posts feature. One schema serves both sides:
 * server (route handlers, server actions) and client (RHF resolvers).
 * This is the Standard Schema habit carried over from the NestJS repo.
 */

export const POST_STATUSES = ['draft', 'published', 'archived'] as const;

export const listPostsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(10),
  offset: z.coerce.number().int().min(0).default(0),
  status: z.enum(POST_STATUSES).default('published'),
});

export const slugSchema = z
  .string()
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    'Slug chỉ gồm chữ thường, số và dấu gạch',
  );

export const createPostSchema = z.object({
  title: z.string().trim().min(8, 'Tiêu đề tối thiểu 8 ký tự').max(200),
  slug: slugSchema,
  excerpt: z.string().trim().max(300, 'Tóm tắt tối đa 300 ký tự').optional(),
  content: z.string().trim().min(50, 'Nội dung tối thiểu 50 ký tự'),
  status: z.enum(POST_STATUSES),
  tagIds: z.array(z.string()).max(3, 'Chọn tối đa 3 tags'),
});

export const updatePostSchema = createPostSchema;

export const postIdSchema = z.uuid('Post id phải là UUID');

export const toggleLikeSchema = z.object({
  postId: z.uuid(),
});

export type ListPostsQuery = z.infer<typeof listPostsQuerySchema>;
export type CreatePostInput = z.infer<typeof createPostSchema>;
export type UpdatePostInput = z.infer<typeof updatePostSchema>;
