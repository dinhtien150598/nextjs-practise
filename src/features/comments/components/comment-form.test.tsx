import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

/** CommentForm: useActionState flow — server fieldErrors map vào UI. */
const addCommentMock = vi.hoisted(() => vi.fn());
vi.mock('../actions/comments.actions', () => ({
  addCommentAction: addCommentMock,
}));

import { CommentForm } from './comment-form';

describe('<CommentForm />', () => {
  it('gửi form → action nhận (prevState, FormData có postId + body)', async () => {
    addCommentMock.mockResolvedValue({ status: 'success', message: 'Đã gửi.' });

    render(<CommentForm postId="p1" />);
    const textarea = screen.getByRole('textbox');
    fireEvent.change(textarea, { target: { value: 'Bình luận thử' } });
    fireEvent.click(screen.getByRole('button', { name: /gửi bình luận/i }));

    await waitFor(() => expect(addCommentMock).toHaveBeenCalled());
    const [prevState, formData] = addCommentMock.mock.calls[0] as [
      unknown,
      FormData,
    ];
    expect(prevState).toEqual({ status: 'idle' });
    expect(formData.get('postId')).toBe('p1');
    expect(formData.get('body')).toBe('Bình luận thử');
  });

  it('fieldErrors → hiện lỗi dưới textarea', async () => {
    addCommentMock.mockResolvedValue({
      status: 'error',
      message: 'Bình luận chưa hợp lệ.',
      fieldErrors: { body: ['Bình luận tối thiểu 3 ký tự'] },
    });

    render(<CommentForm postId="p1" />);
    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'abc' },
    });
    fireEvent.click(screen.getByRole('button', { name: /gửi bình luận/i }));

    await waitFor(() =>
      expect(
        screen.getByText('Bình luận tối thiểu 3 ký tự'),
      ).toBeInTheDocument(),
    );
  });

  it('state success → hiện message xác nhận', async () => {
    addCommentMock.mockResolvedValue({
      status: 'success',
      message: 'Đã gửi bình luận.',
    });

    render(<CommentForm postId="p1" />);
    fireEvent.click(screen.getByRole('button', { name: /gửi bình luận/i }));

    await waitFor(() =>
      expect(screen.getByText('Đã gửi bình luận.')).toBeInTheDocument(),
    );
  });
});
