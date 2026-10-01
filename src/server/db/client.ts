import 'server-only';

import { serverEnv } from '@/lib/env/server';
import { createDb } from './create-db';

/**
 * THE Drizzle client for Next.js app code (Server Components, actions,
 * route handlers). Services receive `db` or import this directly.
 * Scripts must use `create-db.ts` instead.
 *
 * In dev we stash the client on globalThis so Next.js HMR (which re-runs
 * modules) doesn't open a new connection pool on every edit.
 */
const globalForDb = globalThis as unknown as {
  drizzleDb?: ReturnType<typeof createDb>;
};

export const db = globalForDb.drizzleDb ?? createDb(serverEnv.DATABASE_URL);

if (serverEnv.NODE_ENV !== 'production') {
  globalForDb.drizzleDb = db;
}
