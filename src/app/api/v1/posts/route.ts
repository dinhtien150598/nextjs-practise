import { z } from 'zod';
import { ApiError, apiFailure, apiOk } from '@/lib/errors';
import { postsService } from '@/features/posts/posts.service';

/**
 * GET /api/v1/posts — cursor-paginated published list.
 * ?limit=10&cursor=<base64url> — cursor comes verbatim from the previous
 * page's data.nextCursor. This is the P6 slice of the API layer (P8 adds the
 * full CRUD matrix + tests); it already demonstrates the house style:
 * zod-parse input → service → apiOk/apiFailure envelope, never raw shapes.
 */
const listQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(10),
  cursor: z.string().optional(),
});

export async function GET(request: Request) {
  // Parse OUTSIDE try/catch: reading request.url bails this route out of
  // static prerendering (it's inherently dynamic) — that bail signal is a
  // special error Next uses internally and must propagate, not be swallowed.
  const params = Object.fromEntries(new URL(request.url).searchParams);
  try {
    const parsed = listQuerySchema.safeParse(params);
    if (!parsed.success) {
      throw ApiError.validation(
        z.flattenError(parsed.error),
        'Tham số truy vấn không hợp lệ.',
      );
    }
    return apiOk(await postsService.listPublishedCursor(parsed.data));
  } catch (error) {
    return apiFailure(error);
  }
}
