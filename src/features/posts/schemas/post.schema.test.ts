import { describe, expect, it } from 'vitest';
import { buildCreatePostInput } from '@/tests/factories/post.factory';
import {
  createPostSchema,
  listPostsQuerySchema,
  slugSchema,
} from './post.schema';

/** Zod schema = hợp đồng 2 phía (client RHF + server action) — test riêng. */
describe('post.schema', () => {
  describe('createPostSchema', () => {
    it('chấp nhận input hợp lệ', () => {
      const parsed = createPostSchema.safeParse(buildCreatePostInput());
      expect(parsed.success).toBe(true);
    });

    it('từ chối title < 8 ký tự', () => {
      const parsed = createPostSchema.safeParse(
        buildCreatePostInput({ title: 'ngắn' }),
      );
      expect(parsed.success).toBe(false);
    });

    it('từ chối content < 50 ký tự', () => {
      const parsed = createPostSchema.safeParse(
        buildCreatePostInput({ content: 'quá ngắn' }),
      );
      expect(parsed.success).toBe(false);
    });

    it('từ chối status lạ', () => {
      const parsed = createPostSchema.safeParse(
        buildCreatePostInput({ status: 'queued' as never }),
      );
      expect(parsed.success).toBe(false);
    });

    it('từ chối > 3 tagIds', () => {
      const parsed = createPostSchema.safeParse(
        buildCreatePostInput({
          tagIds: ['a', 'b', 'c', 'd'],
        }),
      );
      expect(parsed.success).toBe(false);
    });
  });

  describe('listPostsQuerySchema', () => {
    it('z.coerce ép query string thành số + clamp mặc định', () => {
      const parsed = listPostsQuerySchema.parse({ limit: '5', offset: '10' });
      expect(parsed).toMatchObject({ limit: 5, offset: 10 });
      expect(parsed.status).toBe('published');
    });

    it('không truyền gì vẫn có default', () => {
      const parsed = listPostsQuerySchema.parse({});
      expect(parsed.limit).toBeGreaterThan(0);
      expect(parsed.offset).toBe(0);
    });

    it('limit > 100 bị từ chối', () => {
      expect(listPostsQuerySchema.safeParse({ limit: '999' }).success).toBe(
        false,
      );
    });
  });

  describe('slugSchema', () => {
    it('nhận slug kebab-case', () => {
      expect(slugSchema.safeParse('bai-viet-thu-1').success).toBe(true);
    });
    it('từ chối khoảng trắng / hoa', () => {
      expect(slugSchema.safeParse('Bai Viet').success).toBe(false);
    });
  });
});
