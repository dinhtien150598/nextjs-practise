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

## Quickstart

```bash
pnpm install
cp .env.example .env          # điền giá trị local
pnpm infra:up                 # postgres 17 + healthcheck
pnpm db:migrate && pnpm db:seed
pnpm dev                      # http://localhost:3000
```

Quality gate: `pnpm build && pnpm lint && pnpm type-check && pnpm test` — 0 error / 0 warning.

## Bản đồ project

- `FEATURES.md` — checklist học tập theo phase P0–P14 (kèm gate matrix)
- `docs/README.md` — thứ tự đọc + mapping "tính năng → docs → code"
- `/demos` — catalog mọi demo của app (chạy `pnpm dev` rồi bấm từng demo)
- `src/features/<feature>/` — vertical slice: `actions/ services/ repositories/ schemas/ components/`

## Tài liệu chi tiết

Xem [`docs/`](./docs/README.md). Bắt đầu từ [`docs/18-gotchas-nextjs16.md`](./docs/18-gotchas-nextjs16.md) nếu bạn đã biết Next.js các phiên bản trước — Next 16 đổi khá nhiều.
