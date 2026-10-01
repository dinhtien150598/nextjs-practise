import { relations } from 'drizzle-orm';
import { user } from './schema/auth';
import { comments } from './schema/comments';
import { postLikes } from './schema/likes';
import { posts } from './schema/posts';
import { postTags, tags } from './schema/tags';

/**
 * Relational queries (RQBv1, drizzle-orm 0.45): lets services call
 * `db.query.posts.findMany({ with: { author: true } })` without hand-written joins.
 *
 * NOTE: Drizzle v1 (currently RC) replaces this API with `defineRelations()`
 * (RQBv2). When v1 goes GA, migrate per docs/07 — the table definitions above
 * stay identical.
 */
export const postsRelations = relations(posts, ({ one, many }) => ({
  author: one(user, { fields: [posts.authorId], references: [user.id] }),
  comments: many(comments),
  postTags: many(postTags),
  likes: many(postLikes),
}));

export const commentsRelations = relations(comments, ({ one }) => ({
  post: one(posts, { fields: [comments.postId], references: [posts.id] }),
  author: one(user, { fields: [comments.authorId], references: [user.id] }),
  parent: one(comments, {
    fields: [comments.parentId],
    references: [comments.id],
    relationName: 'comment_thread',
  }),
}));

export const tagsRelations = relations(tags, ({ many }) => ({
  postTags: many(postTags),
}));

export const postTagsRelations = relations(postTags, ({ one }) => ({
  post: one(posts, { fields: [postTags.postId], references: [posts.id] }),
  tag: one(tags, { fields: [postTags.tagId], references: [tags.id] }),
}));

export const postLikesRelations = relations(postLikes, ({ one }) => ({
  post: one(posts, { fields: [postLikes.postId], references: [posts.id] }),
  user: one(user, { fields: [postLikes.userId], references: [user.id] }),
}));

export const userRelations = relations(user, ({ many }) => ({
  posts: many(posts),
  comments: many(comments),
  likes: many(postLikes),
}));
