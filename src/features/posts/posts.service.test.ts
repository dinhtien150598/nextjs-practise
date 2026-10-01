import { describe, expect, it, vi } from 'vitest';
import {
  buildPostListItem,
  buildRepoPostRow,
} from '@/tests/factories/post.factory';

/**
 * Service tests với FAKE repository (vi.mock module boundary — repository
 * chưa hề kết nối DB). Trọng tâm: business rules của service, đặc biệt là
 * draft-gating matrix của getBySlug (quyết định authorization trung tâm).
 */
const repo = vi.hoisted(() => ({
  findPublished: vi.fn(),
  countPublished: vi.fn(),
  findPublishedCursor: vi.fn(),
  findBySlug: vi.fn(),
  findAllForAuthor: vi.fn(),
  findById: vi.fn(),
  createWithTags: vi.fn(),
  update: vi.fn(),
  softDelete: vi.fn(),
  toggleLike: vi.fn(),
  countLikes: vi.fn(),
  hasLiked: vi.fn(),
}));

vi.mock('./post.repository', () => ({ postRepository: repo }));

import { postsService } from './posts.service';

const VIEWER_AUTHOR = { id: 'user_writer_01', role: 'user' };
const VIEWER_ADMIN = { id: 'user_admin_01', role: 'admin' };

describe('postsService.getBySlug — draft gating (P5 rule)', () => {
  it('published → ai cũng thấy, không cần viewer', async () => {
    const published = buildRepoPostRow({ status: 'published' });
    repo.findBySlug.mockResolvedValue(published);

    const seen = await postsService.getBySlug(published.slug as string);
    expect(seen?.title).toBe(published.title);
    expect(seen?.tags).toHaveLength(1); // postTags[] → tags[] DTO mapping
  });

  it('draft + anonymous → null (không lộ sự tồn tại)', async () => {
    const draft = buildRepoPostRow({ status: 'draft' });
    repo.findBySlug.mockResolvedValue(draft);

    expect(await postsService.getBySlug(draft.slug as string)).toBeNull();
  });

  it('draft + đúng tác giả → thấy full content', async () => {
    const draft = buildRepoPostRow({ status: 'draft' });
    repo.findBySlug.mockResolvedValue(draft);

    const seen = await postsService.getBySlug(
      draft.slug as string,
      VIEWER_AUTHOR,
    );
    expect(seen?.content).toBe(draft.content);
  });

  it('draft + admin → thấy', async () => {
    const draft = buildRepoPostRow({ status: 'draft' });
    repo.findBySlug.mockResolvedValue(draft);

    expect(
      await postsService.getBySlug(draft.slug as string, VIEWER_ADMIN),
    ).not.toBeNull();
  });

  it('draft + user khác → null', async () => {
    const draft = buildRepoPostRow({ status: 'draft' });
    repo.findBySlug.mockResolvedValue(draft);

    expect(
      await postsService.getBySlug(draft.slug as string, {
        id: 'user_stranger',
        role: 'user',
      }),
    ).toBeNull();
  });

  it('bị soft-delete (repository trả null) → null', async () => {
    repo.findBySlug.mockResolvedValue(null);
    expect(await postsService.getBySlug('bat-ky')).toBeNull();
  });
});

describe('postsService.listPublished', () => {
  it('ghép items + total từ 2 repository call', async () => {
    const items = [buildPostListItem()];
    repo.findPublished.mockResolvedValue(items);
    repo.countPublished.mockResolvedValue(42);

    const result = await postsService.listPublished({
      limit: 10,
      offset: 0,
      status: 'published',
    });

    expect(result).toEqual({ items, total: 42, limit: 10, offset: 0 });
    // service chỉforward limit/offset (status lọc ở cached wrapper + repo)
    expect(repo.findPublished).toHaveBeenCalledWith({ limit: 10, offset: 0 });
  });
});

describe('postsService.listPublishedCursor — cursor luân chuyển', () => {
  it('hasMore → nextCursor từ item cuối; hết → null', async () => {
    const last = buildPostListItem({
      publishedAt: new Date('2026-02-01T00:00:00Z'),
    });
    repo.findPublishedCursor
      .mockResolvedValueOnce({ items: [last], hasMore: true })
      .mockResolvedValueOnce({ items: [last], hasMore: false });

    const more = await postsService.listPublishedCursor({ limit: 10 });
    expect(more.hasMore).toBe(true);
    expect(more.nextCursor).toBeTruthy();

    // cursor decode ngược được về (publishedAt, id)
    const decoded = JSON.parse(
      Buffer.from(more.nextCursor!, 'base64url').toString('utf8'),
    );
    expect(decoded.i).toBe(last.id);
    expect(decoded.p).toBe('2026-02-01T00:00:00.000Z');

    const end = await postsService.listPublishedCursor({ limit: 10 });
    expect(end.nextCursor).toBeNull();
  });

  it('cursor bẩn → ApiError VALIDATION_ERROR', async () => {
    await expect(
      postsService.listPublishedCursor({ limit: 10, cursor: 'garbage!!' }),
    ).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
  });
});
