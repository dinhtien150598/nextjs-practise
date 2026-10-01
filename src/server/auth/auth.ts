import 'server-only';

import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { betterAuth } from 'better-auth';
import { admin } from 'better-auth/plugins';
import { db } from '@/server/db/client';
import { account, session, user, verification } from '@/server/db/schema';
import { serverEnv } from '@/lib/env/server';

/**
 * The single Better Auth instance (P5).
 *
 * - Drizzle adapter over the SAME `db` the rest of the app uses — one pool,
 *   no second connection. DDL stays in Drizzle migrations; Better Auth never
 *   migrates its own tables here.
 * - `basePath` must match the route handler mount at
 *   src/app/api/v1/auth/[...all]/route.ts and the client baseURL in
 *   src/lib/auth-client.ts.
 * - Credentials + (optional) GitHub OAuth; admin plugin adds role/ban fields
 *   mirrored in src/server/db/schema/auth.ts.
 */
export const auth = betterAuth({
  baseURL: serverEnv.BETTER_AUTH_URL ?? serverEnv.APP_URL,
  basePath: '/api/v1/auth',
  trustedOrigins: [serverEnv.APP_URL],
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: { user, session, account, verification },
  }),
  emailAndPassword: {
    enabled: true,
    // Demo app: get a usable error while typing, not a 500 after submit.
    minPasswordLength: 8,
  },
  // Wired only when both env vars are set — the app runs fine without GitHub.
  socialProviders:
    serverEnv.GITHUB_CLIENT_ID && serverEnv.GITHUB_CLIENT_SECRET
      ? {
          github: {
            clientId: serverEnv.GITHUB_CLIENT_ID,
            clientSecret: serverEnv.GITHUB_CLIENT_SECRET,
          },
        }
      : {},
  plugins: [admin()],
});

/**
 * Inferred session shape (user + session rows) — use this type everywhere
 * instead of hand-rolling one, so plugin fields (role, banned, ...) stay in sync.
 */
export type AuthSession = typeof auth.$Infer.Session;
