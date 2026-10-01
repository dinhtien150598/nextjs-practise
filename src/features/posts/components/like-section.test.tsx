import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

/**
 * LikeSection: async server comp — session có/không quyết định hasLiked
 * có được gọi hay không. Gọi trực tiếp như một function (await) rồi render.
 */
const m = vi.hoisted(() => ({
  getSessionUser: vi.fn(),
  hasLiked: vi.fn(),
  countLikes: vi.fn(),
}));

vi.mock('@/server/auth/session', () => ({ getSessionUser: m.getSessionUser }));
vi.mock('../post.repository', () => ({
  postRepository: { countLikes: m.countLikes, hasLiked: m.hasLiked },
}));

import { LikeSection } from './like-section';

describe('<LikeSection />', () => {
  it('signed-in → hasLiked được gọi với user id', async () => {
    m.getSessionUser.mockResolvedValue({ id: 'u2', role: 'user' });
    m.countLikes.mockResolvedValue(7);
    m.hasLiked.mockResolvedValue(true);

    const jsx = await LikeSection({ postId: 'p1' });
    render(<>{jsx}</>);

    expect(m.hasLiked).toHaveBeenCalledWith('p1', 'u2');
    expect(
      screen.getByRole('button', { name: /7 likes/i }),
    ).toBeInTheDocument();
  });

  it('anonymous → bỏ qua hasLiked (nhánh user null)', async () => {
    m.getSessionUser.mockResolvedValue(null);
    m.countLikes.mockResolvedValue(3);

    const jsx = await LikeSection({ postId: 'p1' });
    render(<>{jsx}</>);

    expect(m.hasLiked).not.toHaveBeenCalled();
    expect(
      screen.getByRole('button', { name: /3 likes/i }),
    ).toBeInTheDocument();
  });
});
