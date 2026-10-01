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
  APP_URL: z.url().default('http://localhost:3000'),
  DATABASE_URL: z
    .url()
    .refine(
      (url) => url.startsWith('postgres://') || url.startsWith('postgresql://'),
      'DATABASE_URL must be a postgres:// connection string',
    ),
  REVALIDATE_SECRET: z.string().min(8).default('dev-revalidate-secret'),
  // Better Auth refuses to start without a 32+ char secret — enforce at boot.
  // Generate: openssl rand -base64 32
  BETTER_AUTH_SECRET: z
    .string()
    .min(
      32,
      'BETTER_AUTH_SECRET must be 32+ chars — run: openssl rand -base64 32',
    ),
  BETTER_AUTH_URL: z.url().optional(),
  // GitHub OAuth is optional: provider is only wired when both values are set.
  GITHUB_CLIENT_ID: z.string().default(''),
  GITHUB_CLIENT_SECRET: z.string().default(''),
  // Prisma demo (P11) — same server as DATABASE_URL, `shop` schema search_path.
  SHOP_DATABASE_URL: z
    .string()
    .default(
      'postgres://postgres:postgres@localhost:5433/nextjs_practise?schema=shop',
    ),
});
