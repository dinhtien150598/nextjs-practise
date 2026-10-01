import { publicEnvSchema } from './schema';

/**
 * Client-safe environment variables (NEXT_PUBLIC_*).
 *
 * Inlined at BUILD time — changing them requires a rebuild, not a restart.
 * Import from anywhere (client or server). Never put secrets here.
 */
export const publicEnv = publicEnvSchema.parse({
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
});
