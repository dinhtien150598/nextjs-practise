import { z } from 'zod';

/**
 * Pure zod schemas for env vars — no side effects, no 'server-only'.
 * Split from public.ts/server.ts so scripts (seed) and tests can reuse
 * the schemas without tripping the server-only guard.
 */
export const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.url().default('http://localhost:3000'),
});

export const serverEnvSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  DATABASE_URL: z
    .url()
    .refine(
      (url) => url.startsWith('postgres://') || url.startsWith('postgresql://'),
      'DATABASE_URL must be a postgres:// connection string',
    ),
  REVALIDATE_SECRET: z.string().min(8).default('dev-revalidate-secret'),
});
