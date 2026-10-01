import { describe, expect, it, vi } from 'vitest';

/** Comments service: mapping repo row → CommentItem DTO với fake repo. */
const repo = vi.hoisted(() => ({
  findByPost: vi.fn(),
  add: vi.fn(),
}));

vi.mock('./comment.repository', () => ({ commentRepository: repo }));

import { commentsService } from './comments.service';

describe('commentsService.listForPost', () => {
  it('map row → DTO giữ nguyên author + parentId', async () => {
    repo.findByPost.mockResolvedValue([
      {
        id: 'c1',
        body: 'hay',
        createdAt: new Date('2026-01-01'),
        parentId: null,
        author: { id: 'u2', name: 'B', image: null },
      },
      {
        id: 'c2',
        body: 'trả lời',
        createdAt: new Date('2026-01-02'),
        parentId: 'c1',
        author: { id: 'u1', name: 'A', image: null },
      },
    ]);

    const items = await commentsService.listForPost('p1');

    expect(items).toHaveLength(2);
    expect(items[1]).toEqual({
      id: 'c2',
      body: 'trả lời',
      createdAt: new Date('2026-01-02'),
      parentId: 'c1',
      author: { id: 'u1', name: 'A', image: null },
    });
    expect(repo.findByPost).toHaveBeenCalledWith('p1');
  });
});
