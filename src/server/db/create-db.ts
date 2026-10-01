import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as relations from './relations';
import * as schema from './schema';

/**
 * Pure connection factory — NO `server-only` import here on purpose:
 * scripts (seed) and tests need Drizzle outside Next.js, where the
 * server-only guard throws. Next.js app code must import `./client`
 * instead, which keeps the guard.
 *
 * postgres.js note: `prepare: false` avoids the cached-prepared-statement
 * conflict with Next.js per-request module cache in dev.
 */
export function createDb(url: string) {
  const client = postgres(url, { max: 10, prepare: false });
  return drizzle(client, { schema: { ...schema, ...relations } });
}

export type Db = ReturnType<typeof createDb>;
