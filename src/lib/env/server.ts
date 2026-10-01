import 'server-only';

import { serverEnvSchema } from './schema';

/**
 * Server-only environment variables. Importing this module from a Client
 * Component is a BUILD ERROR (via the `server-only` package) — exactly the
 * safety net we want for secrets. Schemas live in ./schema.ts so scripts
 * and tests can validate env without this guard.
 *
 * The whole process.env goes through the schema: new vars are added in
 * ./schema.ts only — unknown keys are stripped, missing required keys throw
 * at first import (fail-fast at boot, never mid-request).
 */
export const serverEnv = serverEnvSchema.parse(process.env);
