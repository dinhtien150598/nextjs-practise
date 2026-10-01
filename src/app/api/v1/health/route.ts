import { sql } from 'drizzle-orm';
import { apiOk } from '@/lib/errors';
import { db } from '@/server/db/client';

/**
 * GET /api/v1/health — liveness + DB reachability. Uptime monitors point
 * here; DB check degrades to 503 (status:'degraded') instead of 500 so the
 * difference "app up, database down" is machine-readable.
 */
export async function GET() {
  try {
    await db.execute(sql`select 1`);
    return apiOk({
      status: 'ok',
      database: 'up',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    // DB unreachable — still an explicit envelope, never a raw stack.
    console.error('[health] database check failed:', error);
    return Response.json(
      {
        ok: true,
        data: {
          status: 'degraded',
          database: 'down',
          timestamp: new Date().toISOString(),
        },
      },
      { status: 503 },
    );
  }
}
