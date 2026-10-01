import { describe, expect, it, vi } from 'vitest';
import type { FormActionState } from '@/lib/forms';

/**
 * Server action tests — mocking đúng ranh giới: session guard, repository,
 * next/cache (updateTag), next/navigation (redirect). Nội dung test: xác
 * thực chạy TRƯỚC parse (không leak), lỗi slug trùng map ra fieldErrors.
 */
const mocks = vi.hoisted(() => ({
  requireUser: vi.fn(),
  createWithTags: vi.fn(),
  update: vi.fn(),
  softDelete: vi.fn(),
  toggleLike: vi.fn(),
  updateTag: vi.fn(),
  redirect: vi.fn(),
}));

vi.mock('@/server/auth/session', () => ({ requireUser: mocks.requireUser }));
vi.mock('../post.repository', () => ({
  postRepository: {
    createWithTags: mocks.createWithTags,
    update: mocks.update,
    softDelete: mocks.softDelete,
    toggleLike: mocks.toggleLike,
  },
}));
vi.mock('next/cache', () => ({ updateTag: mocks.updateTag }));
vi.mock('next/navigation', () => ({ redirect: mocks.redirect }));

import {
  createPostAction,
  deletePostAction,
  toggleLikeAction,
  updatePostAction,
} from './posts.actions';

const SESSION = { id: 'user_admin_01', role: 'admin' };

function formData(overrides: Record<string, string | string[]> = {}) {
  const fd = new FormData();
  fd.set('title', 'Tiêu đề bài viết thử nghiệm');
  fd.set('slug', 'tieu-de-bai-viet-thu-nghiem');
  fd.set('content', 'Nội dung dài hơn 50 ký tự để đạt ngưỡng schema yêu cầu.');
  fd.set('status', 'draft');
  for (const [k, v] of Object.entries(overrides)) {
    if (Array.isArray(v)) v.forEach((item) => fd.append(k, item));
    else fd.set(k, v);
  }
  return fd;
}

describe('createPostAction', () => {
  it('unauthenticated → redirect sign-in TRƯỚC khi đụng repository', async () => {
    mocks.requireUser.mockImplementation(() => {
      throw new Error('NEXT_REDIRECT:/sign-in');
    });

    await expect(
      createPostAction({ status: 'idle' }, formData()),
    ).rejects.toThrow('NEXT_REDIRECT');
    expect(mocks.createWithTags).not.toHaveBeenCalled();
  });

  it('slug trùng (23505) → fieldErrors.slug, không updateTag', async () => {
    mocks.requireUser.mockResolvedValue(SESSION);
    mocks.createWithTags.mockRejectedValue({ code: '23505' });

    const state: FormActionState = await createPostAction(
      { status: 'idle' },
      formData(),
    );

    expect(state.status).toBe('error');
    expect(state.fieldErrors?.slug?.[0]).toContain('Slug này đã có');
    expect(mocks.updateTag).not.toHaveBeenCalled();
  });

  it('thành công → createWithTags(user.id) + updateTag + redirect', async () => {
    mocks.requireUser.mockResolvedValue(SESSION);
    mocks.createWithTags.mockResolvedValue('new-id-1');

    await createPostAction({ status: 'idle' }, formData({ tagIds: ['t1'] }));

    expect(mocks.createWithTags).toHaveBeenCalledWith(
      expect.objectContaining({ slug: 'tieu-de-bai-viet-thu-nghiem' }),
      'user_admin_01',
      ['t1'],
    );
    expect(mocks.updateTag).toHaveBeenCalledWith('posts');
    expect(mocks.redirect).toHaveBeenCalledWith(
      '/dashboard/posts?created=new-id-1',
    );
  });
});

describe('updatePostAction', () => {
  const UUID = '123e4567-e89b-42d3-a456-426614174000';

  it('id không hợp lệ → error, repo không đụng', async () => {
    mocks.requireUser.mockResolvedValue(SESSION);

    const state = await updatePostAction(
      { status: 'idle' },
      formData({ id: 'bad-id' }),
    );

    expect(state.status).toBe('error');
    expect(state.message).toContain('Post id');
    expect(mocks.update).not.toHaveBeenCalled();
  });

  it('thành công → update(actor) + updateTag post tag + redirect', async () => {
    mocks.requireUser.mockResolvedValue(SESSION);

    await updatePostAction(
      { status: 'idle' },
      formData({ id: UUID, tagIds: ['t1', 't2'] }),
    );

    expect(mocks.update).toHaveBeenCalledWith(
      UUID,
      expect.objectContaining({ slug: 'tieu-de-bai-viet-thu-nghiem' }),
      ['t1', 't2'],
      SESSION,
    );
    expect(mocks.updateTag).toHaveBeenCalledWith('posts');
    expect(mocks.updateTag).toHaveBeenCalledWith(
      'post:tieu-de-bai-viet-thu-nghiem',
    );
    expect(mocks.redirect).toHaveBeenCalledWith('/dashboard/posts');
  });

  it('slug conflict → fieldErrors.slug thay vì crash', async () => {
    mocks.requireUser.mockResolvedValue(SESSION);
    mocks.update.mockRejectedValue({ code: '23505' });

    const state = await updatePostAction(
      { status: 'idle' },
      formData({ id: UUID }),
    );

    expect(state.status).toBe('error');
    expect(state.fieldErrors?.slug).toBeTruthy();
  });
});

describe('deletePostAction', () => {
  const UUID = '123e4567-e89b-42d3-a456-426614174000';

  it('thành công → softDelete(actor) + updateTag posts', async () => {
    mocks.requireUser.mockResolvedValue(SESSION);

    await deletePostAction(formData({ id: UUID }));

    expect(mocks.softDelete).toHaveBeenCalledWith(UUID, SESSION);
    expect(mocks.updateTag).toHaveBeenCalledWith('posts');
  });

  it('id sai → no-op im lặng (form spam không crash)', async () => {
    mocks.requireUser.mockResolvedValue(SESSION);

    await deletePostAction(formData({ id: 'khong-phai-uuid' }));

    expect(mocks.softDelete).not.toHaveBeenCalled();
    expect(mocks.updateTag).not.toHaveBeenCalled();
  });
});

describe('toggleLikeAction', () => {
  it('id không phải UUID → throw, không gọi repo', async () => {
    mocks.requireUser.mockResolvedValue(SESSION);

    await expect(toggleLikeAction('khong-phai-uuid')).rejects.toThrow();
    expect(mocks.toggleLike).not.toHaveBeenCalled();
  });

  it('hợp lệ → repo.toggleLike(postId, session.id)', async () => {
    mocks.requireUser.mockResolvedValue(SESSION);
    mocks.toggleLike.mockResolvedValue({ liked: true, count: 3 });

    await expect(
      toggleLikeAction('123e4567-e89b-42d3-a456-426614174000'),
    ).resolves.toEqual({ liked: true, count: 3 });
    expect(mocks.toggleLike).toHaveBeenCalledWith(
      '123e4567-e89b-42d3-a456-426614174000',
      'user_admin_01',
    );
  });
});
