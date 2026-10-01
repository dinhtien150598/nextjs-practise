import { z } from 'zod';
import { ApiError, apiFailure, apiOk } from '@/lib/errors';
import { parseJsonBody } from '@/lib/api';
import { commentRepository } from '@/features/comments/comment.repository';
import { commentsService } from '@/features/comments/comments.service';
import { postsService } from '@/features/posts/posts.service';
import { getSessionUser } from '@/server/auth/session';

const addCommentSchema = z.object({
  body: z.string().trim().min(3, 'Bình luận tối thiểu 3 ký tự').max(2000),
});

/** GET — public, uncached (fresh comments), flat oldest-first. */
export async function GET(
  _request: Request,
  context: RouteContext<'/api/v1/posts/[slug]/comments'>,
) {
  try {
    const { slug } = await context.params;
    const post = await postsService.getBySlug(slug);
    if (!post) throw ApiError.notFound('Bài viết');
    return apiOk(await commentsService.listForPost(post.id));
  } catch (error) {
    return apiFailure(error);
  }
}

/** POST — session-required (401 envelope for anonymous), zod body. */
export async function POST(
  request: Request,
  context: RouteContext<'/api/v1/posts/[slug]/comments'>,
) {
  try {
    const { slug } = await context.params;
    const user = await getSessionUser();
    if (!user) throw ApiError.unauthorized();

    const post = await postsService.getBySlug(slug);
    if (!post) throw ApiError.notFound('Bài viết');

    const input = await parseJsonBody(request, addCommentSchema);
    const created = await commentRepository.add(post.id, user.id, input.body);

    return Response.json(
      {
        ok: true,
        data: {
          id: created.id,
          body: input.body,
          parentId: null,
          author: { id: user.id, name: user.name, image: user.image ?? null },
        },
      } as const,
      { status: 201 },
    );
  } catch (error) {
    return apiFailure(error);
  }
}
