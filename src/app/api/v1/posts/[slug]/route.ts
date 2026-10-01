import { ApiError, apiFailure, apiOk } from '@/lib/errors';
import { postsService } from '@/features/posts/posts.service';
import { getSessionUser, toViewer } from '@/server/auth/session';

/**
 * GET /api/v1/posts/[slug] — published detail; OPTIONAL AUTH demo:
 * anonymous → published only (draft = 404, không lộ sự tồn tại); signed-in
 * author/admin → thấy cả draft của mình (same rule as the UI service gate).
 */
export async function GET(
  _request: Request,
  context: RouteContext<'/api/v1/posts/[slug]'>,
) {
  try {
    const { slug } = await context.params;
    const viewer = toViewer(await getSessionUser());
    const post = await postsService.getBySlug(slug, viewer);
    if (!post) throw ApiError.notFound('Bài viết');
    return apiOk(post);
  } catch (error) {
    return apiFailure(error);
  }
}
