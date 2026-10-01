import 'server-only';

import { serverEnvSchema } from './schema';

/**
 * Server-only environment variables. Importing this module from a Client
 * Component is a BUILD ERROR (via the `server-only` package) — exactly the
 * safety net we want for secrets. Schemas live in ./schema.ts so scripts
 * and tests can validate env without this guard.
 *
 * P5 adds BETTER_AUTH_SECRET / GitHub OAuth vars.
 */
export const serverEnv = serverEnvSchema.parse({
  NODE_ENV: process.env.NODE_ENV,
  DATABASE_URL: process.env.DATABASE_URL,
});
