'use server';

import { refresh } from 'next/cache';
import { z } from 'zod';
import { fieldErrorsFromZod, type FormActionState } from '@/lib/forms';
import { commentRepository } from '../comment.repository';

/**
 * Comment action returns FormActionState for useActionState — the
 * progressive-enhancement pattern: the form works even before hydration.
 * refresh() re-runs the client router cache → the uncached Suspense section
 * refetches and shows the new comment.
 *
 * TODO(P5): TEMP_AUTHOR_ID → session user; require auth to comment.
 */
const TEMP_AUTHOR_ID = 'user_reader_01';

const addCommentSchema = z.object({
  postId: z.uuid('Post id không hợp lệ'),
  body: z.string().trim().min(3, 'Bình luận tối thiểu 3 ký tự').max(2000),
});

export async function addCommentAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const parsed = addCommentSchema.safeParse({
    postId: formData.get('postId'),
    body: formData.get('body'),
  });

  if (!parsed.success) {
    return {
      status: 'error',
      message: 'Bình luận chưa hợp lệ.',
      fieldErrors: fieldErrorsFromZod(parsed.error),
    };
  }

  try {
    await commentRepository.add(
      parsed.data.postId,
      TEMP_AUTHOR_ID,
      parsed.data.body,
    );
  } catch (error) {
    console.error('[addCommentAction]', error);
    return { status: 'error', message: 'Lỗi server khi gửi bình luận.' };
  }

  refresh();
  return { status: 'success', message: 'Đã gửi bình luận.' };
}
