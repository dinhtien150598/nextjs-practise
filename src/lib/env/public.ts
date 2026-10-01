import { z } from 'zod';

/**
 * Client-safe environment variables (NEXT_PUBLIC_*).
 *
 * Inlined at BUILD time — changing them requires a rebuild, not a restart.
 * Import from anywhere (client or server). Never put secrets here.
 */
const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.url().default('http://localhost:3000'),
});

export const publicEnv = publicEnvSchema.parse({
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
});
