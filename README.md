# NextJsPractise

> Learning reference cho **Next.js 16 App Router + hệ sinh thái** — đồng thời là **boilerplate production-grade** để clone khởi động project thật.

Tương đương `NestJsPractise` ở phía backend: mỗi feature của framework có demo riêng, docs tiếng Việt theo template cố định, cấu trúc chuẩn để reuse.

## Stack

| Lớp         | Công nghệ                                               |
| ----------- | ------------------------------------------------------- |
| Framework   | Next.js 16.3 (App Router, Turbopack, React 19.2)        |
| Ngôn ngữ    | TypeScript strict, pnpm, ESM                            |
| Styling     | Tailwind CSS v4 (CSS-first `@theme`) + shadcn/ui        |
| Database    | PostgreSQL 17 (Docker) + Drizzle ORM v1                 |
| ORM phụ     | Prisma 7 (demo so sánh — schema `shop`)                 |
| Auth        | Better Auth (credentials + GitHub OAuth, RBAC)          |
| Validation  | Zod v4 (env, actions, API, forms — chung schema 2 phía) |
| Client data | TanStack Query v5 + Zustand v5                          |
| Forms       | React Hook Form + `@hookform/resolvers`                 |
| Test        | Vitest 5 + React Testing Library                        |
| Lint/Format | oxlint type-aware (plugin `nextjs`) + Prettier          |

## Request flow (toàn cảnh)

```
                    ┌──────────────────────────────────────────────────┐
 Browser ──────────►│ proxy.ts (cookie presence cho /dashboard/**)     │
                    └──────────────┬───────────────────────────────────┘
                                   ▼
                 ┌─────────────────────────────────────────────────────┐
                 │ RSC render  (app/ — routes mỏng)                    │
                 │  ├─ "use cache"  server/cache/cached-queries.ts     │
                 │  │    cacheLife + cacheTag  → invalidate:           │
                 │  │      updateTag (action) · revalidateTag('max')   │
                 │  ├─ Suspense hole  uncached (comments, like, shop)  │
                 │  └─ session        server/auth (Better Auth)        │
                 └──────────────┬──────────────────────────────────────┘
                                ▼
                 ┌─────────────────────────────────────────────────────┐
                 │ features/<x>/  action → service → repository        │
                 │   zod schemas dùng chung 2 phía (lib/forms.ts)      │
                 └──────┬─────────────────────────────┬────────────────┘
                        ▼                             ▼
                 ┌─────────────┐               ┌──────────────┐
                 │ Drizzle     │  public schema│ Prisma 7     │ shop schema
                 │ (blog)      │───────────────│ (demo)       │
                 └─────────────┘  PostgreSQL   └──────────────┘
                                   1 container :5433

Client islands: TanStack Query (server cache) · Zustand (UI state) · RHF (forms)
```

## Quickstart

```bash
pnpm install
cp .env.example .env
# trong .env: BETTER_AUTH_SECRET=$(openssl rand -base64 32)
pnpm infra:up                          # postgres 17 :5433 + healthcheck
pnpm db:generate && pnpm db:migrate    # drizzle (blog, public schema)
pnpm db:generate:prisma && pnpm db:migrate:prisma   # prisma (shop schema)
pnpm db:seed && pnpm db:seed:prisma
pnpm dev                               # http://localhost:3000
```

Đăng nhập thử: `admin@next.local` / `writer@next.local` / `reader@next.local` — mật khẩu chung `Password123!` (RBAC: chỉ admin vào được `/dashboard/admin`).

Quality gate: `pnpm build && pnpm lint && pnpm type-check && pnpm test` — 0 error / 0 warning. Coverage: `pnpm test:cov` (threshold 70%). Bundle: `pnpm analyze`.

## Git hooks & CI

Ba tầng chặn, mỗi tầng một vai trò:

| Tầng         | Khi nào            | Check gì                                                               | Bỏ qua                           |
| ------------ | ------------------ | ---------------------------------------------------------------------- | -------------------------------- |
| `pre-commit` | `git commit`       | lint-staged: prettier + oxlint --fix **đúng phần staged** (nhanh, <5s) | `git commit --no-verify`         |
| `commit-msg` | `git commit`       | commitlint conventional (`feat(p5): ...`)                              | `git commit --no-verify`         |
| `pre-push`   | `git push`         | **gate đầy đủ**: build · lint · type-check · test                      | `git push --no-verify`           |
| CI           | push/PR lên GitHub | cùng gate + coverage 70%, Postgres service container :5433             | — (bắt buộc, merge block nếu đỏ) |

`pnpm install` tự kích hoạt hooks qua script `prepare` (husky). CI chưa chạy cho đến khi repo có remote GitHub — workflow đã sẵn ở `.github/workflows/ci.yml`.

## Bản đồ project

- `FEATURES.md` — checklist học tập theo phase P0–P14 (kèm gate matrix)
- `docs/README.md` — thứ tự đọc + mapping "tính năng → docs → code"
- `/demos` — catalog mọi demo của app (chạy `pnpm dev` rồi bấm từng demo)
- `src/features/<feature>/` — vertical slice: `actions/ services/ repositories/ schemas/ components/`

## Tài liệu chi tiết

Xem [`docs/`](./docs/README.md). Bắt đầu từ [`docs/18-gotchas-nextjs16.md`](./docs/18-gotchas-nextjs16.md) nếu bạn đã biết Next.js các phiên bản trước — Next 16 đổi khá nhiều.
