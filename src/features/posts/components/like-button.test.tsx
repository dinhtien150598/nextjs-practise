import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

/**
 * LikeButton: useOptimistic — click flips UI NGAY trong transition; action
 * lỗi → rollback về confirmed state + toast. Server action được mock, toast
 * được mock (sonner không có Toaster trong jsdom).
 */
const toggleLikeMock = vi.hoisted(() => vi.fn());
vi.mock('../actions/posts.actions', () => ({
  toggleLikeAction: toggleLikeMock,
}));
vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

import { LikeButton } from './like-button';

describe('<LikeButton />', () => {
  it('click → optimistic flip tức thì, rồi xác nhận từ server', async () => {
    toggleLikeMock.mockResolvedValue({ liked: true, count: 6 });

    render(<LikeButton postId="p1" initialLiked={false} initialCount={5} />);
    const button = screen.getByRole('button', { name: /5 likes/i });

    fireEvent.click(button);

    // optimistic: trước khi action resolve, count đã +1
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: /6 likes/i }),
      ).toBeInTheDocument(),
    );
    await waitFor(() => expect(toggleLikeMock).toHaveBeenCalledWith('p1'));
  });

  it('action throw → rollback về số cũ + toast error', async () => {
    toggleLikeMock.mockRejectedValue(new Error('db down'));

    render(<LikeButton postId="p1" initialLiked={false} initialCount={5} />);
    fireEvent.click(screen.getByRole('button', { name: /5 likes/i }));

    // sau transition kết thúc, optimistic rollback → 5
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: /5 likes/i }),
      ).toBeInTheDocument(),
    );
    const { toast } = await import('sonner');
    expect(toast.error).toHaveBeenCalled();
  });
});
