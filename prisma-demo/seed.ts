/**
 * Idempotent shop seed — chạy qua `pnpm db:seed:prisma` (tsx).
 * Dùng ADAPTER trực tiếp (không qua server/db/prisma.ts vì script chạy ngoài
 * Next, cần tránh 'server-only' + alias '@/').
 */
import path from 'node:path';

// CI không có .env (env thật từ workflow) — loadEnvFile ném ENOENT khi
// file thiếu, nên phải bọc như seed của Drizzle bên trên.
try {
  process.loadEnvFile(path.resolve(import.meta.dirname, '../.env'));
} catch {
  // Không có .env → dựa vào biến môi trường đã export.
}

import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

const adapter = new PrismaPg({
  connectionString: process.env.SHOP_DATABASE_URL,
});
const prisma = new PrismaClient({ adapter });

const CATEGORIES = [
  { name: 'Điện tử', slug: 'dien-tu' },
  { name: 'Lập trình', slug: 'lap-trinh', parent: 'dien-tu' },
  { name: 'Nhà cửa', slug: 'nha-cua' },
] as const;

const PRODUCTS = [
  {
    name: 'Bàn phím cơ 60%',
    slug: 'ban-phim-co-60',
    priceCents: 1290000,
    stock: 12,
    category: 'dien-tu',
  },
  {
    name: 'Chuột không dây',
    slug: 'chuot-khong-day',
    priceCents: 450000,
    stock: 30,
    category: 'dien-tu',
  },
  {
    name: 'Màn hình 27" 2K',
    slug: 'man-hinh-27-2k',
    priceCents: 6490000,
    stock: 5,
    category: 'dien-tu',
  },
  {
    name: 'Sách: Clean Code',
    slug: 'sach-clean-code',
    priceCents: 320000,
    stock: 20,
    category: 'lap-trinh',
  },
  {
    name: 'Đèn bàn LED',
    slug: 'den-ban-led',
    priceCents: 275000,
    stock: 15,
    category: 'nha-cua',
  },
] as const;

async function main() {
  const existing = await prisma.shopCategory.findUnique({
    where: { slug: 'dien-tu' },
  });
  if (existing) {
    console.log('✔ Shop seed already applied — nothing to do.');
    return;
  }

  const created: Record<string, string> = {};
  for (const cat of CATEGORIES) {
    const row = await prisma.shopCategory.create({
      data: {
        name: cat.name,
        slug: cat.slug,
        parentId: 'parent' in cat ? created[cat.parent] : null,
      },
    });
    created[cat.slug] = row.id;
  }

  await prisma.shopProduct.createMany({
    data: PRODUCTS.map((product) => ({
      name: product.name,
      slug: product.slug,
      priceCents: product.priceCents,
      stock: product.stock,
      categoryId: created[product.category],
    })),
  });

  // 1 đơn hàng mẫu (PAID) với 2 items — $transaction demo data
  const keyboard = await prisma.shopProduct.findUniqueOrThrow({
    where: { slug: 'ban-phim-co-60' },
  });
  const book = await prisma.shopProduct.findUniqueOrThrow({
    where: { slug: 'sach-clean-code' },
  });
  await prisma.shopOrder.create({
    data: {
      status: 'PAID',
      totalCents: keyboard.priceCents + book.priceCents,
      items: {
        create: [
          {
            productId: keyboard.id,
            quantity: 1,
            unitPriceCents: keyboard.priceCents,
          },
          { productId: book.id, quantity: 1, unitPriceCents: book.priceCents },
        ],
      },
    },
  });

  console.log('✔ Shop seeded: 3 categories, 5 products, 1 order.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
