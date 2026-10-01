# 18 — Gotchas Next.js 16 (đọc trước khi vào code)

Mọi mục dưới đây đều **đâm trúng thật** trong lúc build repo này — ghi lại nguyên văn kèm fix.

## Breakiging changes bắt buộc nhớ

1. **Async request APIs**: `params`, `searchParams`, `cookies()`, `headers()` đều là Promise — luôn `await`. Dùng `PageProps<'/route'>` / `RouteContext<'/route'>` từ `next typegen` để có type chuẩn.
2. **`proxy.ts` thay `middleware.ts`**: named export `proxy` + `config.matcher`, chỉ Node.js runtime. Tên cũ còn chạy nhưng deprecated.
3. **`next lint` đã bị xoá** — build không lint. Lint bằng CLI riêng: `oxlint --type-aware src` (repo này). Cú pháp disable: rule report `react(purity)` nhưng phải viết `eslint-disable-next-line react-hooks/purity` — tiền tố `react-hooks/`, không phải `react/`.
4. **`cacheComponents: true`** (top-level) = mô hình cache tường minh; chi tiết [04](./04-caching-cache-components.md). Tóm tắt: uncached read ngoài Suspense = build error; `Date.now()`/`new Date()` chạm shell = build error; `revalidateTag` 2 args.
5. **Parallel slots bắt buộc `default.tsx`** — thiếu sẽ hỏng khi hard-nav sang route không khớp slot.
6. **`viewport` export riêng** — gộp vào `metadata` là type error.
7. **Turbopack mặc định** dev + build; config `webpack` gây fail build. `--webpack` vẫn còn cho tool cần stats (bundle analyzer).
8. **Node ≥ 20.9**; build output không in size bảng nữa.

## Lỗi build/runtime từng gặp & fix

| #   | Triệu chứng                                                                                | Nguyên nhân                                          | Fix                                                                             |
| --- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------- | ------------------------------------------------------------------------------- |
| 1   | `create-next-app` từ chối tên có chữ hoa                                                   | quy tắc npm name                                     | scaffold `nextjs-practise-tmp` rồi dời vào thư mục đích                         |
| 2   | `tsc` lỗi file đã xoá (`Cannot find module .../dashboard/page.js` trong `.next/dev/types`) | typegen cũ kẹt                                       | `rm -rf .next && pnpm exec next typegen`                                        |
| 3   | `server-only` throw khi chạy seed bằng tsx                                                 | package ném lỗi ngoài Next                           | tách file thuần (`create-db.ts`) + stub alias cho vitest                        |
| 4   | `blocking-prerender-current-time`                                                          | `Date.now()` trong shell                             | `performance.now()` cho đo; `await connection()` trước prisma call              |
| 5   | `/dashboard` prerender error                                                               | uncached read ngoài Suspense                         | `instant = false` ở layout (opt-out validation)                                 |
| 6   | `Expected 2 arguments` trên `revalidateTag`                                                | Next 16 bắt `revalidateTag(tag, profile)`            | `revalidateTag('posts', 'max')`                                                 |
| 7   | Build treo "prerender interrupted" khi route handler đọc `request.url` trong try/catch     | nuốt bail-out signal                                 | raw parse NGOÀI try, schema parse TRONG try                                     |
| 8   | `/blog/unknown` trả 200 (không phải 404)                                                   | soft-404: shell 200 stream trước, kèm robots noindex | chấp nhận — kiểm tra content + noindex                                          |
| 9   | lucide `Github` không tồn tại                                                              | brand icons bị xoá khỏi lucide                       | icon thay thế; không tra icon cũ                                                |
| 10  | `LayoutProps<'/(marketing)'>` type error                                                   | route group không có URL key trong typegen           | inline props type cho layout group                                              |
| 11  | Instrumentation crash `BETTER_AUTH_SECRET undefined`                                       | env parse object thủ công thiếu biến mới             | `serverEnvSchema.parse(process.env)`                                            |
| 12  | Vitest không thấy `.env`                                                                   | setup không tự load                                  | `process.loadEnvFile('.env')` trong setup.ts                                    |
| 13  | RHF `watch()` lint `incompatible-library`                                                  | React Compiler skip memo                             | disable từng dòng + comment lý do                                               |
| 14  | oxlint không nhận `oxlint-disable react/purity`                                            | prefix sai                                           | phải là `react-hooks/purity`                                                    |
| 15  | pnpm kêu ERR_PNPM_IGNORED_BUILDS                                                           | build script của deps                                | `pnpm-workspace.yaml` `allowBuilds` (placeholder phải sửa thành true/false tay) |
| 16  | Prisma 7: `url` cấm trong schema.prisma                                                    | v7 chuyển URL sang config                            | `prisma.config.ts` `datasource.url` + loadEnvFile tay                           |
| 17  | Prisma trong Suspense vẫn lỗi `new Date()`                                                 | internals chạy trước suspend                         | `await connection()` đầu component                                              |
| 18  | `experimental-analyze` treo                                                                | tool Turbopack-native chưa ổn định                   | `ANALYZE=true next build --webpack` cho analyzer                                |
| 19  | Test fail "Invalid post id" với uuid `1111...`                                             | zod 4 check variant bits                             | dùng uuid v4 thật                                                               |

## Việc hay quên

- Tick FEATURES.md + 1 commit `feat(pN): ...` mỗi phase; gate = `pnpm build && pnpm lint && pnpm type-check && pnpm test` = 0 lỗi 0 warning.
- Format trước commit (`pnpm format`) — prettier sort classes nhiều khi đổi file bạn tưởng chưa đụng.
- Thay đổi schema auth (plugin) → migration + seed re-run (demo DB drop được: `docker compose down -v`).
- `pnpm db:seed` / `db:seed:prisma` idempotent — chạy lại vô hại.

## Links

- [01-project-structure](./01-project-structure.md) · [04-caching-cache-components](./04-caching-cache-components.md)
