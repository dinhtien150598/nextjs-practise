import { pgEnum } from 'drizzle-orm/pg-core';

/** Lifecycle of a blog post — mirrors the status pattern from the NestJS blog domain. */
export const postStatusEnum = pgEnum('post_status', [
  'draft',
  'published',
  'archived',
]);
