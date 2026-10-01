import { z } from 'zod';

/**
 * Shared zod schemas for the posts feature. One schema serves both sides:
 * server (route handlers, server actions) and client (RHF resolvers, P4).
 * P4 adds createPostSchema / updatePostSchema / likePostSchema here.
 */

export const POST_STATUSES = ['draft', 'published', 'archived'] as const;

export const listPostsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(10),
  offset: z.coerce.number().int().min(0).default(0),
  status: z.enum(POST_STATUSES).default('published'),
});

export type ListPostsQuery = z.infer<typeof listPostsQuerySchema>;
