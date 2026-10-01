import { describe, expect, it, vi } from 'vitest';
import type { PostListItem } from '@/features/posts/types/post.types';

/**
 * Route-handler tests: call the exported GET/POST functions directly with a
 * synthetic Request — no network, no DB. Services are mocked at the module
 * boundary (vi.hoisted so the factory can reference the fns); the unit under
 * test is the handler itself (parse → service → envelope contract).
 */
const { listPublishedCursorMock, getBySlugMock } = vi.hoisted(() => ({
  listPublishedCursorMock: vi.fn(),
  getBySlugMock: vi.fn(),
}));

vi.mock('@/features/posts/posts.service', () => ({
  postsService: {
    listPublishedCursor: listPublishedCursorMock,
    getBySlug: getBySlugMock,
  },
}));

import { GET } from './route';

const FIXTURE = {
  items: [
    {
      id: 'p1',
      title: 'Bài 1',
      slug: 'bai-1',
      excerpt: null,
      coverImageUrl: null,
      status: 'published',
      viewCount: 1,
      publishedAt: '2026-01-01T00:00:00.000Z',
      author: { id: 'u1', name: 'A', image: null },
      tags: [],
    },
  ] as unknown as PostListItem[],
  hasMore: true,
  nextCursor: 'Y3Vyc29y',
};

describe('GET /api/v1/posts', () => {
  it('200 — envelope {ok:true, data} với limit + cursor', async () => {
    listPublishedCursorMock.mockResolvedValue(FIXTURE);

    const response = await GET(
      new Request('http://localhost/api/v1/posts?limit=5'),
    );

    expect(response.status).toBe(200);
    const body = (await response.json()) as { ok: boolean; data: unknown };
    expect(body.ok).toBe(true);
    expect(body.data).toEqual(FIXTURE);
    expect(listPublishedCursorMock).toHaveBeenCalledWith({
      limit: 5,
      cursor: undefined,
    });
  });

  it('422 — limit sai định dạng → VALIDATION_ERROR envelope', async () => {
    const response = await GET(
      new Request('http://localhost/api/v1/posts?limit=999'),
    );

    expect(response.status).toBe(422);
    const body = (await response.json()) as {
      ok: boolean;
      error: { code: string; details: Record<string, unknown> };
    };
    expect(body.ok).toBe(false);
    expect(body.error.code).toBe('VALIDATION_ERROR');
    expect(body.error.details).toHaveProperty('fieldErrors.limit');
    expect(listPublishedCursorMock).not.toHaveBeenCalled();
  });

  it('service lỗi → envelope {ok:false}, không crash handler', async () => {
    listPublishedCursorMock.mockRejectedValue(new Error('db down'));

    const response = await GET(
      new Request('http://localhost/api/v1/posts?limit=5'),
    );

    const body = (await response.json()) as {
      ok: boolean;
      error: { code: string };
    };
    expect(response.status).toBe(500);
    expect(body.ok).toBe(false);
    expect(body.error.code).toBe('INTERNAL_ERROR');
  });
});
