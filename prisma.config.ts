import path from 'node:path';
import { defineConfig } from 'prisma/config';

/**
 * Prisma 7 CLI config — KHÔNG còn auto-load .env như v6, nên nạp tay ngay
 * đây (cwd = project root khi chạy qua pnpm scripts). Schema + migrations
 * sống trong prisma-demo/ để tách bạch với drizzle/.
 */
process.loadEnvFile(path.resolve(import.meta.dirname, '.env'));

export default defineConfig({
  schema: path.resolve(import.meta.dirname, 'prisma-demo/schema.prisma'),
  // Prisma 7: URL migrate nằm ở ĐÂY, không còn trong schema.prisma
  datasource: {
    url: process.env.SHOP_DATABASE_URL ?? '',
  },
  migrations: {
    path: path.resolve(import.meta.dirname, 'prisma-demo/migrations'),
  },
});
