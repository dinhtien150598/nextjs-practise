import { describe, expect, it, vi } from 'vitest';
import type { PostDetail } from '@/features/posts/types/post.types';

/**
 * Route-handler tests for the comments endpoints — the optional-auth +
 * session-required matrix, envelope mapping included.
 */
const m = vi.hoisted(() => ({
  getBySlug: vi.fn(),
  listForPost: vi.fn(),
  add: vi.fn(),
  getSessionUser: vi.fn(),
}));

vi.mock('@/features/posts/posts.service', () => ({
  postsService: { getBySlug: m.getBySlug },
}));
vi.mock('@/features/comments/comments.service', () => ({
  commentsService: { listForPost: m.listForPost },
}));
vi.mock('@/features/comments/comment.repository', () => ({
  commentRepository: { add: m.add },
}));
vi.mock('@/server/auth/session', () => ({
  getSessionUser: m.getSessionUser,
  toViewer: (u: unknown) => u,
}));

import { GET, POST } from './route';

const CTX = {
  params: Promise.resolve({ slug: 'bai-1' }),
} as unknown as RouteContext<'/api/v1/posts/[slug]/comments'>;

const POST_ROW: PostDetail = {
  id: 'p1',
  title: 'Bài 1',
  slug: 'bai-1',
  excerpt: null,
  coverImageUrl: null,
  status: 'published',
  publishedAt: null,
  viewCount: 0,
  author: { id: 'u1', name: 'A', image: null },
  tags: [],
  content: 'nội dung',
  createdAt: new Date(),
  updatedAt: new Date(),
};

const SESSION_USER = { id: 'u2', name: 'B', role: 'user', image: null };

describe('GET /api/v1/posts/[slug]/comments', () => {
  it('404 — post không tồn tại → NOT_FOUND envelope', async () => {
    m.getBySlug.mockResolvedValue(null);

    const response = await GET(new Request('http://localhost/x'), CTX);
    const body = (await response.json()) as {
      ok: boolean;
      error: { code: string };
    };

    expect(response.status).toBe(404);
    expect(body.ok).toBe(false);
    expect(body.error.code).toBe('NOT_FOUND');
  });

  it('200 — danh sách bình luận (uncached)', async () => {
    m.getBySlug.mockResolvedValue(POST_ROW);
    m.listForPost.mockResolvedValue([
      {
        id: 'c1',
        body: 'hay',
        createdAt: new Date('2026-01-01'),
        parentId: null,
        author: { id: 'u2', name: 'B', image: null },
      },
    ]);

    const response = await GET(new Request('http://localhost/x'), CTX);
    const body = (await response.json()) as { ok: boolean; data: unknown[] };

    expect(response.status).toBe(200);
    expect(body.ok).toBe(true);
    expect(body.data).toHaveLength(1);
    expect(m.listForPost).toHaveBeenCalledWith('p1');
  });
});

describe('POST /api/v1/posts/[slug]/comments', () => {
  it('401 — anonymous → UNAUTHORIZED envelope', async () => {
    m.getBySlug.mockResolvedValue(POST_ROW);
    m.getSessionUser.mockResolvedValue(null);

    const response = await POST(
      new Request('http://localhost/x', {
        method: 'POST',
        body: JSON.stringify({ body: 'hello' }),
      }),
      CTX,
    );
    const body = (await response.json()) as { error: { code: string } };

    expect(response.status).toBe(401);
    expect(body.error.code).toBe('UNAUTHORIZED');
    expect(m.add).not.toHaveBeenCalled();
  });

  it('422 — body quá ngắn → VALIDATION_ERROR', async () => {
    m.getSessionUser.mockResolvedValue(SESSION_USER);

    const response = await POST(
      new Request('http://localhost/x', {
        method: 'POST',
        body: JSON.stringify({ body: 'hi' }),
      }),
      CTX,
    );
    const body = (await response.json()) as { error: { code: string } };

    expect(response.status).toBe(422);
    expect(body.error.code).toBe('VALIDATION_ERROR');
  });

  it('422 — body không phải JSON → BAD_REQUEST', async () => {
    m.getSessionUser.mockResolvedValue(SESSION_USER);

    const response = await POST(
      new Request('http://localhost/x', {
        method: 'POST',
        body: 'not-json{{',
      }),
      CTX,
    );

    const body = (await response.json()) as { error: { code: string } };
    expect(response.status).toBe(400);
    expect(body.error.code).toBe('BAD_REQUEST');
  });

  it('201 — tạo bình luận, trả CommentItem + envelope', async () => {
    m.getSessionUser.mockResolvedValue(SESSION_USER);
    m.getBySlug.mockResolvedValue(POST_ROW);
    m.add.mockResolvedValue({ id: 'c9' });

    const response = await POST(
      new Request('http://localhost/x', {
        method: 'POST',
        body: JSON.stringify({ body: 'Bình luận hợp lệ' }),
      }),
      CTX,
    );
    const body = (await response.json()) as {
      ok: boolean;
      data: { id: string; author: { id: string } };
    };

    expect(response.status).toBe(201);
    expect(body.ok).toBe(true);
    expect(body.data.id).toBe('c9');
    expect(body.data.author.id).toBe('u2');
    expect(m.add).toHaveBeenCalledWith('p1', 'u2', 'Bình luận hợp lệ');
  });
});
