# 01 — Cấu trúc project

## Là gì & cung cấp gì

Bố cục "app mỏng — feature dày": route chỉ là mỏng nối, toàn bộ logic nằm trong `src/features/*`. Đảm bảo: tìm code theo **feature** (posts, comments, auth, shop) chứ không theo loại file.

## Sơ đồ

```
src/
├── app/                    # ROUTES THÔI — không logic
│   ├── (marketing)/        # route group: blog + demos (cached shell + Suspense)
│   ├── (auth)/             # sign-in/sign-up (instant = false — đọc session)
│   ├── (dashboard)/        # session guard ở layout, instant = false
│   ├── api/v1/             # route handlers (envelope lib/errors.ts)
│   └── demos/              # catalog demo từng feature
├── features/<x>/           # DOMAIN LOGIC — mỗi feature tự trị:
│   ├── actions/            #   'use server' — entry mutation, guard session
│   ├── services/           #   business rules (không đụng Drizzle/Prisma client)
│   ├── repository/         #   duy nhất tầng chạm ORM
│   ├── schemas/            #   zod — dùng chung 2 phía client/server
│   ├── components/         #   component của feature (cả server lẫn client)
│   └── *.test.ts(x)        #   test đặt CẠNH file
├── components/
│   ├── ui/                 # output shadcn — KHÔNG sửa tay (oxlint ignore)
│   ├── layout/  common/  providers/
├── lib/                    # ISOMORPHIC — bundle-safe (env, errors, forms, api-client...)
├── server/                 # SERVER-ONLY — import 'server-only' ở mọi entry
│   ├── db/                 #   drizzle (client/create-db/schema/seed) + prisma.ts
│   ├── auth/               #   betterAuth instance + session helpers
│   └── cache/              #   "use cache" read models
├── stores/                 # zustand
└── tests/                  # setup vitest + stubs + factories
```

## Cách project này dùng

- **Layering**: `action/page → service → repository`. Service nhận DTO, trả DTO, không import `db`. Repository là tầng duy nhất biết SQL/ORM — xem `src/features/posts/posts.service.ts` vs `post.repository.ts`.
- **Ranh giới lib/server**: `lib/` import được từ client; `server/` có `import 'server-only'` → client lỡ import là **build error** ngay. Lý do tách `create-db.ts` (thuần, cho script/test) khỏi `client.ts` (server-only) xem [16-testing-vitest](./16-testing-vitest.md).
- **Route group làm "chế độ render"**: `(marketing)` = cached + Suspense holes; `(dashboard)` + `(auth)` = `export const instant = false` (dữ liệu live/session). Chi tiết [04-caching-cache-components](./04-caching-cache-components.md).
- **Đặt file mới vào đâu?** Logic domain → `features/<x>/`; dùng chung nhiều feature, không secret → `lib/`; chỉ server, có secret → `server/`.

## Gotchas

- `components/ui` để nguyên output shadcn, không tween tay — muốn variant thì bọc component riêng ở `features/*/components`.
- Test colocated trong `features/` vẫn bị đếm vào coverage — cấu hình exclude trong `vitest.config.ts`.

## Links

- [02-app-router-routing](./02-app-router-routing.md) · [03-server-client-components](./03-server-client-components.md)
