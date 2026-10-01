# 07 — Drizzle ORM (chính)

## Là gì & cung cấp gì

ORM SQL-shaped: query nhìn như SQL, type sinh từ schema TS. Repo dùng **Drizzle 0.45.x stable + RQBv1** (`relations()`), KHÔNG dùng v1 RC (`defineRelations` chỉ có ở RC) — migration path ghi chú sẵn trong code.

## Cài đặt trong repo

```
docker-compose.yml   # postgres:17-alpine, port 5433 (5432 đã có chủ)
pnpm db:generate     # drizzle-kit generate → drizzle/000X_*.sql (commit vào git)
pnpm db:migrate      # apply
pnpm db:studio       # GUI
pnpm db:seed         # tsx src/server/db/seed.ts (idempotent)
```

## Cách project này dùng

- **Client tách 2 file** (`src/server/db/`): `create-db.ts` THUẦN (factory `createDb(url)` — script/seed/test dùng) và `client.ts` (`import 'server-only'` + singleton `globalThis` chống HMR leak pool).
- **Schema theo domain**: `schema/{posts,comments,tags,likes,auth,enums}.ts` — index callbacks trả ARRAY (chuẩn 0.45). Soft delete: cột `deletedAt` + mọi public query `isNull(posts.deletedAt)`.
- **Relations** (`relations.ts`): RQBv1 `relations()` để dùng `db.query.posts.findMany({ with: { author, postTags: { with: { tag } } } })` — nested include 1 round-trip.
- **Ownership scoping** (`post.repository.ts`, pattern P5): mutation nhận `actor: {id, role}`; WHERE thêm `eq(posts.authorId, actor.id)` cho non-admin — `and(a, b)` chấp nhận `undefined` nên viết admin-bypass gọn:

```ts
.where(and(eq(posts.id, id), actor.role === 'admin' ? undefined : eq(posts.authorId, actor.id)))
```

- **Cursor pagination** (`findPublishedCursor`): keyset `(published_at, id) DESC`, fetch `limit + 1` để biết `hasMore` không cần COUNT. Cursor = base64url JSON — encode/decode nằm trong service.
- **Transactions**: `db.transaction(async (tx) => ...)` — createWithTags (post+tags), toggleLike (composite PK idempotent), shop checkout bên Prisma đối chiếu [17](./17-prisma-vs-drizzle.md).

## Gotchas

- **Soft delete + UNIQUE slug**: row soft-deleted vẫn giữ constraint → test tạo lại cùng slug văng duplicate. Int test hard-delete remnant trước chạy (`beforeAll`).
- **`and(...)` với `undefined`** là pattern hợp lệ của drizzle — nhưng đừng lạm dụng, admin check 1 dòng là đủ.
- Seed chạy bằng tsx (ngoài Next) — không được import gì chạm `server-only`; đó là lý do kiến trúc 2 file client.
- `prepare: false` trong postgres.js config (pool chung nhiều prepared statement contexts).

## Links

- [17-prisma-vs-drizzle](./17-prisma-vs-drizzle.md) · [16-testing-vitest](./16-testing-vitest.md)
