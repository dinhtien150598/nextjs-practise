/**
 * Cache tag constants — single place so invalidation call sites can never
 * drift from the tags assigned inside cached queries. Case-sensitive.
 */
export const CACHE_TAGS = {
  posts: 'posts',
  tags: 'tags',
  comments: 'comments',
} as const;

/** Tag a specific post's cached entry, e.g. `post:hello-world`. */
export function postTag(slug: string): string {
  return `post:${slug}`;
}
