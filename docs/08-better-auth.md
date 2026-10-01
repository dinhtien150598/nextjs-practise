# 08 — Better Auth (credentials + GitHub + admin)

## Là gì & cung cấp gì

Auth self-host, TypeScript-first: server instance `betterAuth()` + client `createAuthClient()`, plugin hệ (admin = role/ban). Repo dùng **1.7.7** (plan ghi 1.6 nhưng 1.7 đã GA — nâng cấp có chủ đích).

## Cách project này dùng (4 điểm phải KHỚP nhau)

1. **Server** `src/server/auth/auth.ts`: `betterAuth({ basePath: '/api/v1/auth', database: drizzleAdapter(db, { provider: 'pg', schema: {...} }), emailAndPassword, socialProviders.github (bật khi có env), plugins: [admin()] })`.
2. **Mount** `src/app/api/v1/auth/[...all]/route.ts`: `toNextJsHandler(auth)` — path KHỚP `basePath`.
3. **Client** `src/lib/auth-client.ts`: `createAuthClient({ baseURL: '<app>/api/v1/auth', plugins: [adminClient()] })` — baseURL KHỚP mount.
4. **Schema** `src/server/db/schema/auth.ts`: hand-write theo contract; **admin plugin thêm cột** `user.banned/ban_reason/ban_expires`, `session.impersonated_by` (đối chiếu `better-auth/dist/plugins/admin/schema.mjs`). `role` do plugin khai báo — KHÔNG cần `user.additionalFields`.

**Guard 2 lớp:**

- `src/proxy.ts` — cookie **presence** (rẻ, không DB) cho `/dashboard/**`, redirect `/sign-in?redirect=...`.
- `(dashboard)/layout.tsx` — `requireUser()` verify session thật (đây là guard đúng); admin page + admin actions dùng `requireAdmin()`.

**Session helpers** (`src/server/auth/session.ts`): `getSessionUser` / `requireUser(returnTo)` / `requireAdmin` / `toViewer`. Type `SessionUser` normalize `role` thành `string` (Better Auth infer plugin fields optional dù DB NOT NULL).

**RBAC demo**: `/dashboard/admin` — `auth.api.setRole/banUser/unbanUser` qua form actions, bảng user + post count (`userRepository.findAllWithPostCount` — leftJoin count).

**Seed credentials**: `better-auth/crypto` `hashPassword('Password123!')` → `account` rows `provider_id='credential'`. Đăng nhập: `admin@next.local` / `writer@next.local` / `reader@next.local`.

## Gotchas

- `BETTER_AUTH_SECRET` **required min 32 chars** trong `serverEnvSchema` — thiếu là crash lúc boot (đúng thiết kế fail-fast; `openssl rand -base64 32`).
- Thêm/bớt plugin → cập nhật schema auth.ts + migration (hoặc `pnpm dlx @better-auth/cli generate` rồi diff).
- `getSessionUser` là read động — page dùng nó phải nằm sau `instant = false` hoặc trong Suspense hole.
- GitHub OAuth: app vẫn chạy khi thiếu env — nút ẩn qua prop từ server page (đọc serverEnv quyết định render).

## Links

- [04-caching-cache-components](./04-caching-cache-components.md) · [12-route-handlers-api](./12-route-handlers-api.md)
