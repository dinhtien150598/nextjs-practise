# 17 — Prisma 7 vs Drizzle: so sánh trên chính repo này

> Repo chạy CẢ HAI ORM trên **cùng 1 Postgres**: Drizzle quản lý schema `public` (blog domain), Prisma quản lý schema `shop` (`@@schema("shop")`). Không giẫm chân nhau.

## Vì sao có cả hai?

- **Drizzle = chính**: SQL-shaped, nhẹ, migration SQL đọc được, khớp kinh nghiệm backend.
- **Prisma = demo**: nhiều team dùng; đọc code Prisma giúp bạn maintain dự án người khác. Chỉ dùng cho shop domain (P11) làm mồi so sánh.

## Cài đặt & cấu hình — khác biệt lớn nhất ở Prisma 7

| Chủ đề       | Drizzle (0.45)                         | Prisma (7.0.1)                               |
| ------------ | -------------------------------------- | -------------------------------------------- |
| Schema       | TS: `src/server/db/schema/*.ts`        | DSL riêng: `prisma-demo/schema.prisma`       |
| Migration    | `drizzle-kit generate` → SQL tự review | `prisma migrate dev` → SQL + shadow DB       |
| Client       | `createDb(url)` — 1 hàm thuần          | BẮT BUỘC driver adapter + `prisma.config.ts` |
| Multi-schema | `pgSchema("shop")` trong code          | `schemas = ["shop"]` + `@@schema("shop")`    |

### ⚠️ Prisma 7 breaking changes từng đâm trúng repo này

1. **`url` bị cấm trong schema.prisma** → connection string cho migrate chuyển sang `prisma.config.ts` (`datasource.url`). Lỗi: `The datasource property 'url' is no longer supported`.
2. **`prisma.config.ts` không tự nạp `.env`** → phải `process.loadEnvFile()` tay trong config.
3. **Generator `prisma-client-js` deprecated** → dùng `prisma-client` với `output` bắt buộc (`src/generated/prisma`, đã .gitignore).
4. **Driver adapter mặc định** → `new PrismaClient({ adapter: new PrismaPg({ connectionString }) })`, không có engine binary.

## Code so sánh cùng 1 tác vụ

**Tạo bản ghi có relation (Drizzle — `post.repository.ts`):**

```ts
await db.transaction(async (tx) => {
  const [post] = await tx
    .insert(posts)
    .values(input)
    .returning({ id: posts.id });
  await tx
    .insert(postTags)
    .values(tagIds.map((tagId) => ({ postId: post.id, tagId })));
});
```

**Prisma — nested create, 1 call (shop: tạo order + items):**

```ts
await tx.shopOrder.create({
  data: { totalCents, items: { create: orderItems } }, // không cần insert 2 bước
});
```

**Tăng/giảm số học:** Drizzle `{ stock: sql\`stock - 1\` }`· Prisma`{ stock: { decrement: 1 } }`.

## Khi nào chọn gì?

- **Dự án mới, team backend, thích SQL** → Drizzle (chính sách của repo này).
- **Bảo trì dự án có sẵn dùng Prisma** → dùng tiếp Prisma; docs này đủ để đọc code.
- **Cần cả hai**: tách schema như repo này (`public` vs `shop`) — zero conflict, 1 connection pool mỗi ORM (nhớ nhớ: 2 pool trên 1 DB, đặt `max` thấp).

## File tham chiếu trong repo

- `prisma-demo/schema.prisma` · `prisma.config.ts` · `prisma-demo/seed.ts`
- `src/server/db/prisma.ts` (adapter + singleton) · `src/features/shop/**` (repository/service/action mirror posts feature)
- `/demos/prisma` — trang demo: category tree, đặt hàng `$transaction` trừ stock
