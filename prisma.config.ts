import path from 'node:path';
import { defineConfig } from 'prisma/config';

/**
 * Prisma 7 CLI config — KHÔNG còn auto-load .env như v6, nên nạp tay ngay
 * đây (cwd = project root khi chạy qua pnpm scripts). Schema + migrations
 * sống trong prisma-demo/ để tách bạch với drizzle/.
 *
 * try/catch: CI không có file .env (env thật đến từ workflow env) —
 * loadEnvFile ném lỗi khi file không tồn tại, không được để crash config.
 */
try {
  process.loadEnvFile(path.resolve(import.meta.dirname, '.env'));
} catch {
  // Không có .env → dựa vào biến môi trường đã export (CI/production).
}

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
