/**
 * Central query-key registry for TanStack Query. Never inline string keys in
 * hooks — import from here so invalidation matches exactly (hierarchical
 * arrays: invalidating ['posts'] kills every list/detail/infinite below it).
 *
 *    posts.all          → ['posts']
 *    posts.list(q)      → ['posts', 'list', q]
 *    posts.infinite(q)  → ['posts', 'infinite', q]
 *    posts.detail(slug) → ['posts', 'detail', slug]
 *    comments(postId)   → ['comments', postId]
 */
export const queryKeys = {
  posts: {
    all: ['posts'] as const,
    list: (q: { tag?: string; limit?: number } = {}) =>
      ['posts', 'list', q] as const,
    infinite: (q: { limit?: number } = {}) => ['posts', 'infinite', q] as const,
    detail: (slug: string) => ['posts', 'detail', slug] as const,
  },
  comments: (postId: string) => ['comments', postId] as const,
} as const;
