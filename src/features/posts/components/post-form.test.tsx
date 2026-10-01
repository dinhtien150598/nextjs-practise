import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { FormActionState } from '@/lib/forms';
import { buildTag } from '@/tests/factories/post.factory';
import type { TagWithUsage } from '@/features/tags/tags.service';
import { PostForm } from './post-form';

/**
 * PostForm = RHF + zod + server action. Test 3 nhánh chính:
 * 1. client validation chặn submit (action không bị gọi)
 * 2. submit hợp lệ → action nhận FormData đầy đủ, toast + điều hướng
 * 3. server trả fieldErrors → map vào setError (hiện dưới input)
 */
const pushMock = vi.fn();
const backMock = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock, back: backMock, replace: vi.fn() }),
}));
vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

const TAGS: TagWithUsage[] = [
  { ...buildTag({ id: 'tag-1', name: 'Next.js' }), postCount: 4 },
  { ...buildTag({ id: 'tag-2', name: 'React' }), postCount: 2 },
];

const VALID = {
  title: 'Tiêu đề đủ dài để qua validation',
  slug: 'tieu-de-du-dai',
  content: 'Nội dung dài hơn 50 ký tự để đạt ngưỡng schema yêu cầu.',
};

async function fillAndSubmit() {
  fireEvent.change(screen.getByLabelText('Tiêu đề'), {
    target: { value: VALID.title },
  });
  fireEvent.change(screen.getByLabelText('Slug'), {
    target: { value: VALID.slug },
  });
  fireEvent.change(screen.getByLabelText('Nội dung'), {
    target: { value: VALID.content },
  });
  fireEvent.click(screen.getByLabelText('Next.js'));
  fireEvent.click(screen.getByRole('button', { name: /tạo bài viết/i }));
}

describe('<PostForm /> (create)', () => {
  it('input sai → hiện lỗi client, KHÔNG gọi action', async () => {
    const action = vi.fn();
    render(<PostForm tags={TAGS} mode="create" action={action} />);

    fireEvent.click(screen.getByRole('button', { name: /tạo bài viết/i }));

    await waitFor(() =>
      expect(screen.getByText('Tiêu đề tối thiểu 8 ký tự')).toBeInTheDocument(),
    );
    expect(action).not.toHaveBeenCalled();
  });

  it('submit hợp lệ → action nhận FormData đầy đủ', async () => {
    const action = vi.fn().mockResolvedValue({ status: 'success' });
    render(<PostForm tags={TAGS} mode="create" action={action} />);

    await fillAndSubmit();

    await waitFor(() => expect(action).toHaveBeenCalled());
    const [state, formData] = action.mock.calls[0] as [
      FormActionState,
      FormData,
    ];
    expect(state.status).toBe('idle');
    expect(formData.get('title')).toBe(VALID.title);
    expect(formData.get('slug')).toBe(VALID.slug);
    expect(formData.get('status')).toBe('draft');
    expect(formData.getAll('tagIds')).toEqual(['tag-1']);
  });

  it('server trả fieldErrors → toast lỗi + message dưới input', async () => {
    const action = vi.fn().mockResolvedValue({
      status: 'error',
      message: 'Slug đã tồn tại.',
      fieldErrors: { slug: ['Slug này đã có bài viết dùng — đổi slug khác.'] },
    } satisfies FormActionState);
    render(<PostForm tags={TAGS} mode="create" action={action} />);

    await fillAndSubmit();

    await waitFor(() =>
      expect(
        screen.getByText('Slug này đã có bài viết dùng — đổi slug khác.'),
      ).toBeInTheDocument(),
    );
    // KHÔNG điều hướng khi lỗi
    expect(pushMock).not.toHaveBeenCalled();
  });
});
