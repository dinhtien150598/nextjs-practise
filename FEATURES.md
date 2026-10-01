# FEATURES — Next.js 16 Learning Checklist

> Checklist học tập Next.js 16 App Router + hệ sinh thái, tổ chức theo phase.
> Mỗi phase kết thúc bằng gate:
>
> ```bash
> pnpm build && pnpm lint && pnpm type-check && pnpm test
> ```
>
> Yêu cầu: **0 error / 0 warning**. Mỗi phase = 1 conventional commit `feat(pN): ...`.
> Tài liệu chi tiết từng chủ đề nằm ở `docs/` — xem `docs/README.md` để có thứ tự đọc.

## P0 — Scaffold & tooling

- [x] Scaffold Next.js 16 (App Router, TypeScript, Tailwind v4, src dir, Turbopack)
- [x] Git init + conventional commits theo phase
- [x] TypeScript strict, target ES2022, path alias `@/*`
- [x] oxlint type-aware với plugin `nextjs` + `react` + `jsx-a11y` + `import` + `unicorn`
- [x] Prettier + prettier-plugin-tailwindcss (tách biệt hoàn toàn khỏi lint)
- [x] Vitest 5 + jsdom + RTL setup, smoke test
- [x] Scripts: `dev / build / lint / format / format:check / type-check / test`
- [x] `FEATURES.md`, `docs/README.md`, `README.md` skeleton

## P1 — Foundation: layout, theme, shadcn/ui, env

- [x] Design tokens Tailwind v4 (`@theme` trong `globals.css`, CSS-first, không config file)
- [x] Dark/light mode với `next-themes` + `theme-toggle`
- [x] `shadcn init` + bộ components gốc (button, input, card, dialog, table, badge, skeleton…)
- [x] Root layout: `next/font` (Inter + Playfair Display), `metadataBase`, providers
- [x] Layout components dùng chung: site-header, site-footer, page-header, demo-card, empty-state
- [x] `SubmitButton` dùng `useFormStatus` (dùng lại ở mọi form)
- [x] Env validation zod fail-fast (`lib/env/*`) + check lúc boot qua `instrumentation.ts`
- [x] `.env.example` có section comment

## P2 — Infrastructure: PostgreSQL + Drizzle

- [x] `docker-compose.yml` postgres:17 + healthcheck (`pg_isready`), script `infra:up/down`
- [x] Drizzle schema blog domain: posts, comments, tags (M-N), likes, enums
- [x] Bảng auth Better Auth (user/session/account/verification) + field `role`
- [x] `defineRelations()` (RQBv2) + `db.query` relation queries
- [x] DB client singleton (`server/`) + `import 'server-only'`
- [x] drizzle-kit generate/migrate/studio, migrations commit vào git
- [x] Seed idempotent (users, posts, comments, tags, likes) chạy bằng `tsx`

## P3 — Rendering & caching showcase

- [x] RSC vs Client Components: demo `/demos/rsc-vs-client`
- [x] `loading.tsx` + streaming Suspense (comments stream sau shell)
- [x] `error.tsx` / `global-error.tsx` / `not-found.tsx` + demo `/demos/errors`
- [x] Blog list: static + ISR (`export const revalidate`), timestamp chứng minh cache
- [x] `generateStaticParams` cho post detail
- [x] `"use cache"` + `cacheLife` / `cacheTag` (Cache Components)
- [x] On-demand revalidation: `revalidateTag` 2-arg, `updateTag`, route `/api/v1/revalidate`
- [x] `React.cache()` request memoization
- [x] Phân tầng data: repository → service (posts, tags)

## P4 — Server Actions & Forms

- [x] Server actions CRUD posts (create/update/delete) trong `features/posts/actions`
- [x] `useActionState` cho form có server validation
- [x] `useFormStatus` qua `SubmitButton` dùng chung
- [x] `useOptimistic` cho like + comment
- [x] React Hook Form + `standardSchemaResolver` — 1 zod schema dùng cả 2 phía
- [x] `db.transaction` demo: tạo post kèm tags trong 1 transaction
- [x] Toast `sonner` cho kết quả action
- [x] Dashboard CRUD pages: list / new / edit

## P5 — Authentication: Better Auth

- [x] better-auth server: drizzle adapter, credentials + GitHub OAuth
- [x] role field (admin plugin tự khai báo `role` — không cần `additionalFields`) + RBAC
- [x] `auth-client` + hooks `useSession`
- [x] Mount `/api/v1/auth/[...all]`
- [x] Trang sign-in / sign-up (route group `(auth)`)
- [x] Session guard ở `(dashboard)/layout.tsx` (source of truth server-side)
- [x] `src/proxy.ts` (ex-middleware): check cookie + redirect, nodejs runtime
- [x] Trang `/dashboard/admin` gate theo role
- [x] Seed users với password hash `better-auth/crypto`

## P6 — Client data: TanStack Query + Zustand

- [x] `QueryProvider` + `lib/query-keys.ts` chuẩn hoá query key
- [x] `lib/api-client.ts` typed fetch + parse error envelope
- [x] `useInfiniteQuery` + cursor pagination: `/demos/query/infinite`
- [x] `useMutation` + optimistic + rollback: `/demos/query/optimistic`
- [x] RSC prefetch + `HydrationBoundary`: `/demos/query/hydration`
- [x] Zustand store (`useShallow`, persist): `/demos/zustand` + draft autosave settings

## P7 — Advanced routing

- [x] Parallel routes: `@analytics` + `@notifications` với `default.tsx` (bắt buộc ở 16)
- [x] Intercepting routes: `/demos/feed` modal `(.)photo/[id]` — soft-nav modal, hard-nav page
- [x] `/demos` catalog cross-link toàn bộ demo
- [x] React 19.2 extras: `<Activity>`, `useEffectEvent`, `<ViewTransition>` — `/demos/react-19`

## P8 — API layer: Route Handlers

- [x] REST `/api/v1`: posts (list cursor/[slug]/comments/likes), health
- [x] Zod parse query/body, envelope `{ ok, data | error }` thống nhất
- [x] `AppError` mapping → status code (mirror AllExceptionsFilter)
- [x] Optional auth qua session trong route handler
- [x] Route handler tests gọi trực tiếp handler function

## P9 — Metadata & SEO

- [x] Root metadata + `template` + `viewport` export
- [x] `generateMetadata` động cho post detail
- [x] OG image động `next/og` (`opengraph-image.tsx`, async params)
- [x] `sitemap.ts` / `robots.ts` / `manifest.ts`
- [x] JSON-LD `BlogPosting`

## P10 — Testing sweep

- [x] Unit: `lib/utils`, zod schemas
- [x] Service với fake repository
- [x] Route handler test gọi trực tiếp
- [x] Component test RTL (post-card, form)
- [x] Test factories (`src/tests/factories`)
- [x] Coverage + threshold, script `test:cov`

## P11 — Prisma 7 demo + so sánh ORM

- [x] `prisma-demo/schema.prisma` domain shop, `@@schema("shop")`, cùng 1 Postgres với Drizzle
- [x] PrismaClient + `@prisma/adapter-pg` (driver adapter)
- [x] `/demos/prisma` + `features/shop`
- [x] `docs/17-prisma-vs-drizzle.md` so sánh trên chính repo này

## P12 — Performance & polish

- [x] React Compiler trial (`reactCompiler: true`) — đo build time, keep/revert có ghi chú
- [x] `@next/bundle-analyzer` + script `analyze`
- [x] Dynamic import widget nặng (lazy load)
- [x] Audit `next/image` (`priority`, `sizes`, `qualities`) + demo `/demos/image-font`

## P13 — Docs sweep & README final

- [x] 18 docs tiếng Việt đủ template (Là gì / Cài đặt / Cách dùng / Gotchas / Links)
- [x] `docs/README.md`: reading order + mapping "tính năng → docs → code"
- [x] README final: stack table + ASCII request-flow diagram + quickstart
- [x] Fresh-clone audit sạch: install → infra → migrate → seed → gate

## P14 — Optional: husky + CI

- [x] husky + lint-staged (pre-commit: format + lint staged)
- [x] husky `pre-push`: gate ĐẦY ĐỦ (build · lint · type-check · test) chặn trước khi push
- [x] commitlint (conventional commits)
- [x] GitHub Actions CI (postgres service container, chạy full gate)

---

## Gate matrix — kiểm chứng từng phase

| Phase | Check chức năng ngoài gate                                                                |
| ----- | ----------------------------------------------------------------------------------------- |
| P0    | `pnpm dev` boot, smoke test xanh                                                          |
| P1    | Landing render light/dark; xoá env bắt buộc → boot fail với message zod rõ ràng           |
| P2    | `docker compose ps` healthy; seed chạy lại no-op                                          |
| P3    | Sửa SQL thấy stale đến khi revalidate; unknown slug → 404; comments stream                |
| P4    | Tạo/sửa/xoá post end-to-end; like revert khi server lỗi                                   |
| P5    | Sign-out vào `/dashboard` → redirect sign-in; `reader@` không vào được `/dashboard/admin` |
| P6    | Infinite scroll qua trang; hydration demo không có client waterfall                       |
| P7    | Slot dashboard load độc lập; modal ↔ page khi đổi kiểu navigation                         |
| P8    | curl matrix 200/401/404/422 đúng envelope                                                 |
| P9    | View-source có meta từng post; `/sitemap.xml`, `/robots.txt` sống                         |
| P10   | `pnpm test:cov` đạt threshold                                                             |
| P11   | `/demos/prisma` render; 2 ORM không giẫm chân nhau                                        |
| P12   | `pnpm analyze` có output; ghi chú build time trước/sau compiler                           |
| P13   | Fresh clone xanh hoàn toàn                                                                |
| P14   | Push → CI xanh                                                                            |
