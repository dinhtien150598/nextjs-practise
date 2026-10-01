# 15 — Env validation (zod fail-fast)

## Là gì & cung cấp gì

Env biến phải hợp lệ mới được boot: zod parse lúc import đầu tiên, sai/thiếu = crash ngay với message rõ — không bao giờ lỗi模糊 giữa runtime.

## Cách project này dùng

- **Schemas thuần** `src/lib/env/schema.ts` — `publicEnvSchema` (NEXT_PUBLIC__) + `serverEnvSchema` (DATABASE_URL postgres://, BETTER_AUTH_SECRET min 32, GITHUB__, SHOP_DATABASE_URL...). Tách schema khỏi parser để **script/test** dùng lại mà không chạm `server-only`.
- **Server** `src/lib/env/server.ts`: `import 'server-only'` + `serverEnvSchema.parse(process.env)` — **toàn bộ** process.env (thêm biến mới chỉ sửa schema; key lạ bị strip; thiếu key required throw ngay).
- **Public** `src/lib/env/public.ts`: `publicEnvSchema.parse({ NEXT_PUBLIC_APP_URL })` — inline lúc BUILD (đổi cần rebuild, không phải restart).
- **Boot check**: `src/instrumentation.ts` register() import env/server khi `NEXT_RUNTIME === 'nodejs'` — fail sớm nhất có thể.

## Quy ước .env

`.env.example` chia section: Runtime / Public / Database / Better Auth / Prisma. `cp .env.example .env` rồi:

- `DATABASE_URL`: port **5433** (postgres chính của máy chiếm 5432).
- `BETTER_AUTH_SECRET`: `openssl rand -base64 32` — bắt buộc.
- `GITHUB_CLIENT_ID/SECRET`: để trống = tắt GitHub OAuth (app vẫn chạy).

## Gotchas

- **Parse object thủ công thay vì process.env** = biến mới "biến mất" lúc runtime (từng làm dev server crash vì BETTER_AUTH_SECRET undefined dù .env có) — luôn parse cả process.env.
- **`process.loadEnvFile()` theo cwd** — trong vitest setup dùng path tương đối `'./.env'` không chạy được qua wrapper; version `import.meta.url` cũng fail do transform. Đơn giản nhất: cwd-based + try/catch.
- Prisma 7 CLI **không tự nạp .env** — nạp trong `prisma.config.ts` (xem [17](./17-prisma-vs-drizzle.md)).

## Links

- [08-better-auth](./08-better-auth.md) · [17-prisma-vs-drizzle](./17-prisma-vs-drizzle.md)
