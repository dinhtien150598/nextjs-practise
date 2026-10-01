'use server';

import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { fieldErrorsFromZod, type FormActionState } from '@/lib/forms';
import { slugify } from '@/lib/utils';
import { postRepository } from '../post.repository';
import { requireUser } from '@/server/auth/session';
import {
  createPostSchema,
  postIdSchema,
  updatePostSchema,
} from '../schemas/post.schema';

/**
 * Server Actions for post CRUD. Rules:
 * - Validate EVERYTHING again on the server with the same zod schema the
 *   client used — client validation is UX, server validation is correctness.
 * - Mutations that invalidate cached reads call updateTag() (read-your-writes,
 *   action-only API). revalidateTag(tag, 'max') stays for webhooks/route handlers.
 *
 * Every action resolves the session itself (requireUser) — a guarded page
 * does NOT make its actions safe.
 */

function slugConflict(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: string }).code === '23505'
  );
}

export async function createPostAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const user = await requireUser('/dashboard/posts/new');

  const parsed = createPostSchema.safeParse({
    title: formData.get('title'),
    slug: formData.get('slug'),
    excerpt: formData.get('excerpt') || undefined,
    content: formData.get('content'),
    status: formData.get('status'),
    tagIds: formData.getAll('tagIds'),
  });

  if (!parsed.success) {
    return {
      status: 'error',
      message: 'Dữ liệu chưa hợp lệ — kiểm tra lại các trường.',
      fieldErrors: fieldErrorsFromZod(parsed.error),
    };
  }

  const { tagIds, ...input } = parsed.data;
  let newId: string;
  try {
    newId = await postRepository.createWithTags(input, user.id, tagIds);
  } catch (error) {
    if (slugConflict(error)) {
      return {
        status: 'error',
        message: 'Slug đã tồn tại.',
        fieldErrors: {
          slug: ['Slug này đã có bài viết dùng — đổi slug khác.'],
        },
      };
    }
    console.error('[createPostAction]', error);
    return { status: 'error', message: 'Lỗi server khi tạo bài viết.' };
  }

  // Cache the user just wrote is stale — expire immediately so the next
  // render refetches (read-your-writes; SWR revalidateTag is too slow here).
  updateTag('posts');
  updateTag(`post:${input.slug}`);

  redirect(`/dashboard/posts?created=${newId}`);
}

export async function updatePostAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const user = await requireUser('/dashboard/posts');
  const id = formData.get('id');
  const parsedId = postIdSchema.safeParse(id);
  if (!parsedId.success) {
    return { status: 'error', message: 'Post id không hợp lệ.' };
  }

  const parsed = updatePostSchema.safeParse({
    title: formData.get('title'),
    slug: formData.get('slug'),
    excerpt: formData.get('excerpt') || undefined,
    content: formData.get('content'),
    status: formData.get('status'),
    tagIds: formData.getAll('tagIds'),
  });

  if (!parsed.success) {
    return {
      status: 'error',
      message: 'Dữ liệu chưa hợp lệ — kiểm tra lại các trường.',
      fieldErrors: fieldErrorsFromZod(parsed.error),
    };
  }

  const { tagIds, ...input } = parsed.data;
  try {
    await postRepository.update(parsedId.data, input, tagIds, user);
  } catch (error) {
    if (slugConflict(error)) {
      return {
        status: 'error',
        message: 'Slug đã tồn tại.',
        fieldErrors: {
          slug: ['Slug này đã có bài viết dùng — đổi slug khác.'],
        },
      };
    }
    console.error('[updatePostAction]', error);
    return { status: 'error', message: 'Lỗi server khi cập nhật bài viết.' };
  }

  updateTag('posts');
  updateTag(`post:${input.slug}`);

  redirect('/dashboard/posts');
}

export async function deletePostAction(formData: FormData): Promise<void> {
  const user = await requireUser('/dashboard/posts');
  const parsed = postIdSchema.safeParse(formData.get('id'));
  if (!parsed.success) return;

  await postRepository.softDelete(parsed.data, user);
  updateTag('posts');
}

export async function toggleLikeAction(
  postId: string,
): Promise<{ liked: boolean; count: number }> {
  const parsed = postIdSchema.safeParse(postId);
  if (!parsed.success) throw new Error('Invalid post id');

  const user = await requireUser();
  return postRepository.toggleLike(parsed.data, user.id);
}

/** Auto-slug helper exposed as an action so the client form never re-implements it. */
export async function suggestSlugAction(title: string): Promise<string> {
  return slugify(title);
}
