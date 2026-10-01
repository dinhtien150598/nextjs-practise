import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { serverEnv } from '@/lib/env/server';
import { CACHE_TAGS } from '@/server/cache/cache-tags';

/**
 * On-demand cache invalidation endpoint (webhook-style, mirrors what a CMS
 * would call). P8 introduces the shared envelope helpers — the shape already
 * matches: { ok: true, data } | { ok: false, error: { code, message } }.
 *
 * Usage: POST /api/v1/revalidate { "tag": "posts", "secret": "..." }
 */

const bodySchema = z.object({
  tag: z.enum([CACHE_TAGS.posts, CACHE_TAGS.tags, CACHE_TAGS.comments]),
  secret: z.string().min(1),
});

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false as const,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid body',
          details: z.treeifyError(parsed.error),
        },
      },
      { status: 422 },
    );
  }

  if (parsed.data.secret !== serverEnv.REVALIDATE_SECRET) {
    return NextResponse.json(
      {
        ok: false as const,
        error: { code: 'UNAUTHORIZED', message: 'Wrong secret' },
      },
      { status: 401 },
    );
  }

  // 'max' = stale-while-revalidate: serve stale immediately, refresh in background.
  revalidateTag(parsed.data.tag, 'max');

  return NextResponse.json({
    ok: true as const,
    data: { revalidated: parsed.data.tag },
  });
}
