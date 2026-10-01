import 'server-only';

import { z } from 'zod';

/**
 * Server-only environment variables. Importing this module from a Client
 * Component is a BUILD ERROR (via the `server-only` package) — exactly the
 * safety net we want for secrets.
 *
 * P2 adds DATABASE_URL, P5 adds BETTER_AUTH_SECRET / GitHub OAuth vars.
 */
const serverEnvSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
});

export const serverEnv = serverEnvSchema.parse({
  NODE_ENV: process.env.NODE_ENV,
});
