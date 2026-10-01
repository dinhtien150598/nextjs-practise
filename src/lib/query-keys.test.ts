import { describe, expect, it } from 'vitest';
import { queryKeys } from './query-keys';

/**
 * Query keys là HỢP ĐỒNG invalidation — sai một phần tử là invalidate trượt.
 * Test này khoá shape lại để refactor key không lặng lẽ phá cache logic.
 */
describe('queryKeys', () => {
  it('hierarchy: invalidate posts.all trúng mọi list/detail', () => {
    const all = queryKeys.posts.all;
    expect(queryKeys.posts.list({ limit: 5 })[0]).toBe(all[0]);
    expect(queryKeys.posts.infinite()[0]).toBe(all[0]);
    expect(queryKeys.posts.detail('slug-x')[0]).toBe(all[0]);
  });

  it('params tạo key khác nhau (không cache trùng)', () => {
    expect(queryKeys.posts.detail('a')).not.toEqual(
      queryKeys.posts.detail('b'),
    );
    expect(queryKeys.posts.list({ limit: 5 })).not.toEqual(
      queryKeys.posts.list({ limit: 10 }),
    );
  });

  it('comments key theo postId', () => {
    expect(queryKeys.comments('p1')).toEqual(['comments', 'p1']);
  });
});
