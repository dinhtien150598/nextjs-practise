# Docs — NextJsPractise

Tài liệu học tập tiếng Việt cho Next.js 16 App Router + hệ sinh thái. Mỗi file theo template cố định:

> **Là gì & cung cấp gì** → **Cài đặt** → **Cách project này dùng** (kèm file refs) → **Gotchas** → **Links**

## Thứ tự đọc đề xuất

1. **Móng**: [18-gotchas-nextjs16](./18-gotchas-nextjs16.md) — đọc trước khi vào code · [01-project-structure](./01-project-structure.md)
2. **Routing & rendering**: [02-app-router-routing](./02-app-router-routing.md) · [03-server-client-components](./03-server-client-components.md)
3. **Data**: [04-caching-cache-components](./04-caching-cache-components.md) · [05-server-actions-forms](./05-server-actions-forms.md) · [07-drizzle](./07-drizzle.md)
4. **Auth & API**: [08-better-auth](./08-better-auth.md) · [12-route-handlers-api](./12-route-handlers-api.md)
5. **Client**: [09-tanstack-query](./09-tanstack-query.md) · [10-zustand](./10-zustand.md) · [11-react-hook-form-zod](./11-react-hook-form-zod.md)
6. **UI & polish**: [06-tailwind4-shadcn](./06-tailwind4-shadcn.md) · [13-metadata-seo](./13-metadata-seo.md) · [14-image-font](./14-image-font.md)
7. **Quality & vận hành**: [15-env-validation](./15-env-validation.md) · [16-testing-vitest](./16-testing-vitest.md) · [17-prisma-vs-drizzle](./17-prisma-vs-drizzle.md)

## Mapping: tính năng → docs → code

| Tính năng                               | Doc | Code chính                                      | Demo route             |
| --------------------------------------- | --- | ----------------------------------------------- | ---------------------- |
| Cấu trúc project                        | 01  | `src/features/`, `src/lib/`, `src/server/`      | —                      |
| Routing, layouts, parallel/intercepting | 02  | `src/app/**`                                    | `/demos/feed`          |
| RSC vs Client                           | 03  | `src/features/posts/components/`                | `/demos/rsc-vs-client` |
| Caching 4 tầng, `use cache`             | 04  | `src/server/cache/`                             | `/blog`                |
| Server actions, forms                   | 05  | `src/features/posts/{actions,components}`       | `/dashboard/posts`     |
| Tailwind v4 + shadcn                    | 06  | `src/components/{ui,common,layout}`             | —                      |
| Drizzle + Postgres                      | 07  | `src/server/db/`                                | `/blog`                |
| Better Auth                             | 08  | `src/server/auth/`, `src/lib/auth-client.ts`    | `/sign-in`             |
| TanStack Query                          | 09  | `src/lib/query-keys.ts`, `src/app/demos/query/` | `/demos/query/*`       |
| Zustand                                 | 10  | `src/stores/`                                   | `/demos/zustand`       |
| RHF + Zod                               | 11  | `src/features/posts/schemas/`                   | `/dashboard/posts/new` |
| Route Handlers + envelope               | 12  | `src/app/api/v1/`, `src/lib/errors.ts`          | `/api/v1/posts`        |
| Metadata, OG, sitemap                   | 13  | `src/app/sitemap.ts` v.v.                       | `/blog/[slug]`         |
| Image & Font                            | 14  | `src/app/layout.tsx`                            | `/demos/image-font`    |
| Env validation                          | 15  | `src/lib/env/`                                  | —                      |
| Vitest + RTL                            | 16  | `src/**/*.test.ts(x)`                           | —                      |
| Prisma vs Drizzle                       | 17  | `prisma-demo/`, `src/features/shop/`            | `/demos/prisma`        |
| Gotchas Next.js 16                      | 18  | —                                               | —                      |

## Convention repo

- Code, comment, identifier: **tiếng Anh**. Docs, phần giải thích: **tiếng Việt**.
- File kebab-case + suffix theo vai trò: `posts.service.ts`, `post.repository.ts`, `post.schema.ts`.
- Layer: `action/page → service → repository`. Service không import Drizzle client.
- Import boundary: `src/lib/` an toàn cho browser; `src/server/` bắt buộc `import 'server-only'`.
- Gate mỗi phase: `pnpm build && pnpm lint && pnpm type-check && pnpm test` = 0/0.
- Version pin exact trong `package.json`.
