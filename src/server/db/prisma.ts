import 'server-only';

import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@/generated/prisma/client';
import { serverEnv } from '@/lib/env/server';

/**
 * Prisma client for the SHOP demo (P11) — lives BESIDE the Drizzle client,
 * same Postgres server, different schema (`?schema=shop` search_path) so the
 * two ORMs never touch each other's tables.
 *
 * Prisma 7 = driver adapters by default: PrismaPg wraps node-postgres and the
 * client speaks the pg protocol through it. Same globalThis singleton rule as
 * client.ts — HMR-proof in dev.
 */
const globalForPrisma = globalThis as unknown as {
  prisma?: ReturnType<typeof createPrisma>;
};

function createPrisma() {
  const adapter = new PrismaPg({
    connectionString: serverEnv.SHOP_DATABASE_URL,
  });
  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createPrisma();

if (serverEnv.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
