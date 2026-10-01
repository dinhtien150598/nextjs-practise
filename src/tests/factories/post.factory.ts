import type { z } from 'zod';
import type { createPostSchema } from '@/features/posts/schemas/post.schema';
import type {
  PostAuthor,
  PostDetail,
  PostListItem,
  PostTag,
} from '@/features/posts/types/post.types';

type CreatePostInput = z.input<typeof createPostSchema>;

/**
 * Test factories — một nguồn dữ liệu hợp lệ cho mọi test (unit/service/
 * component), override theo từng trường hợp thay vì copy-paste fixture.
 * Pattern: buildX(overrides?) spread lên BASE — luôn type-safe với DTO thật.
 */
export const AUTHOR: PostAuthor = {
  id: 'user_writer_01',
  name: 'Writer',
  image: null,
};

export function buildTag(overrides: Partial<PostTag> = {}): PostTag {
  return { id: 'tag-1', name: 'Next.js', slug: 'nextjs', ...overrides };
}

let seq = 0;

export function buildPostListItem(
  overrides: Partial<PostListItem> = {},
): PostListItem {
  seq += 1;
  return {
    id: `post-${seq}`,
    title: `Bài viết thử ${seq}`,
    slug: `bai-viet-thu-${seq}`,
    excerpt: 'Tóm tắt bài thử.',
    coverImageUrl: null,
    status: 'published',
    publishedAt: new Date('2026-01-01T00:00:00Z'),
    viewCount: 10,
    author: AUTHOR,
    tags: [buildTag()],
    ...overrides,
  };
}

export function buildPostDetail(
  overrides: Partial<PostDetail> = {},
): PostDetail {
  return {
    ...buildPostListItem(),
    content: '## Phần 1\n\nNội dung đầy đủ của bài viết thử — đủ dài.',
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-02T00:00:00Z'),
    ...overrides,
  };
}

/** Input khớp createPostSchema — dùng cho schema/service tests. */
export function buildCreatePostInput(
  overrides: Partial<CreatePostInput> = {},
): CreatePostInput {
  return {
    title: 'Tiêu đề đủ dài cho validation',
    slug: `tieu-de-thu-${++seq}`,
    content: 'Nội dung tối thiểu 50 ký tự — draggable từ schema requirement.',
    status: 'draft' as const,
    tagIds: ['tag-1'],
    ...overrides,
  };
}

/**
 * Repo-ROW shape (service input): giống PostDetail nhưng tags còn bọc trong
 * postTags[{tag}] như Drizzle RQB trả về — service map sang DTO.
 */
export function buildRepoPostRow(
  overrides: Partial<PostDetail> = {},
): Record<string, unknown> {
  return {
    ...buildPostDetail(overrides),
    postTags: [{ tag: buildTag() }],
  };
}
