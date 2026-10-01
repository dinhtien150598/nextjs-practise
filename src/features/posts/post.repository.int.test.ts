import { eq } from 'drizzle-orm';
import { beforeAll, describe, expect, it } from 'vitest';
import { serverEnvSchema } from '@/lib/env/schema';
import { createDb } from '@/server/db/create-db';
import { posts as blogPosts, tags } from '@/server/db/schema';
import { postRepository } from './post.repository';

/**
 * Integration test against the real local Postgres (`pnpm infra:up`).
 * Exercises the full mutation surface so schema/DDL drift fails loudly.
 * Creates + soft-deletes its own row — safe to run against seeded data.
 */
const db = createDb(serverEnvSchema.parse(process.env).DATABASE_URL);

const SLUG = 'int-test-post-tam';

beforeAll(async () => {
  // Previous runs leave a SOFT-deleted row holding the unique slug (soft
  // delete keeps the row) — hard-delete remnants so re-runs never collide.
  await db.delete(blogPosts).where(eq(blogPosts.slug, SLUG));

  const tagRows = await db.select({ id: tags.id }).from(tags).limit(2);
  process.env.__INT_TAG_IDS = JSON.stringify(tagRows.map((t) => t.id));
});

describe('post.repository mutations (integration)', () => {
  it('create → read → update → toggleLike → softDelete', async () => {
    const tagIds: string[] = JSON.parse(process.env.__INT_TAG_IDS ?? '[]');

    // createWithTags — transaction inserts post + tag links
    const newId = await postRepository.createWithTags(
      {
        title: 'INT TEST bài viết tạm',
        slug: SLUG,
        content:
          'Nội dung integration test — đủ dài để thỏa mãn constraint của schema.',
        status: 'draft',
        excerpt: 'int-test',
      },
      'user_admin_01',
      tagIds,
    );
    expect(newId).toBeTruthy();

    const found = await postRepository.findById(newId);
    expect(found?.title).toBe('INT TEST bài viết tạm');
    expect(found?.postTags).toHaveLength(tagIds.length);

    // update — replaces tag links
    await postRepository.update(
      newId,
      {
        title: 'INT TEST updated',
        slug: SLUG,
        content:
          'Nội dung integration test — đủ dài để thỏa mãn constraint của schema.',
        status: 'published',
        excerpt: 'updated',
      },
      [],
      { id: 'user_admin_01', role: 'admin' },
    );
    const updated = await postRepository.findById(newId);
    expect(updated?.status).toBe('published');
    expect(updated?.postTags).toHaveLength(0);

    // toggleLike — composite PK makes it idempotent
    const liked = await postRepository.toggleLike(newId, 'user_admin_01');
    expect(liked).toEqual({ liked: true, count: 1 });
    const unliked = await postRepository.toggleLike(newId, 'user_admin_01');
    expect(unliked).toEqual({ liked: false, count: 0 });

    // soft delete hides the row from public queries
    await postRepository.softDelete(newId, {
      id: 'user_admin_01',
      role: 'admin',
    });
    expect(await postRepository.findBySlug(SLUG)).toBeNull();
    expect(await postRepository.findById(newId)).toBeNull();
  });
});
