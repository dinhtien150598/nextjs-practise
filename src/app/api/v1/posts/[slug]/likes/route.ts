import { ApiError, apiFailure, apiOk } from '@/lib/errors';
import { postRepository } from '@/features/posts/post.repository';
import { postsService } from '@/features/posts/posts.service';
import { getSessionUser } from '@/server/auth/session';

/**
 * POST /api/v1/posts/[slug]/likes — toggle like (idempotent composite PK).
 * Auth via session cookie (P5); anonymous callers get a 401 envelope, which
 * the optimistic demo (/demos/query/optimistic) rolls back and surfaces.
 */
export async function POST(
  _request: Request,
  context: RouteContext<'/api/v1/posts/[slug]/likes'>,
) {
  try {
    const { slug } = await context.params;

    const user = await getSessionUser();
    if (!user) throw ApiError.unauthorized();

    const post = await postsService.getBySlug(slug);
    if (!post) throw ApiError.notFound('Bài viết');

    return apiOk(await postRepository.toggleLike(post.id, user.id));
  } catch (error) {
    return apiFailure(error);
  }
}
