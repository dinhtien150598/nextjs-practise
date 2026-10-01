# 04 — Caching & cacheComponents

## Là gì & cung cấp gì

`cacheComponents: true` (next.config.ts) = model cache **tường minh** của Next 16: `'use cache'` + `cacheLife` + `cacheTag` từ `next/cache`, kèm luật cứng: **dữ liệu uncached chạm shell (ngoài Suspense) là build error**.

## Cách project này dùng

**Ba tầng cache thật trong repo:**

1. **`'use cache'` cross-request** — `src/server/cache/cached-queries.ts`: mỗi hàm khai báo `cacheLife({ stale, revalidate, expire })` + `cacheTag(...)`. Blog list/detail/tags đọc qua đây.
2. **`React.cache()` per-request** — `postsService.getBySlug` memo trong 1 lần render (page + generateMetadata chia nhau 1 DB hit), KHÔNG phải cache dài hạn.
3. **Suspense hole** — phần uncached stream sau shell: comments, like theo session, draft preview, Prisma demo.

**Invalidate:**

| API                         | Gọi từ                | Ý nghĩa                                                     |
| --------------------------- | --------------------- | ----------------------------------------------------------- |
| `updateTag(tag)`            | server action         | read-your-writes: request NÀY thấy dữ liệu mới ngay         |
| `revalidateTag(tag, 'max')` | route handler/webhook | SWR 2-arg: request 1 trả stale + refresh nền, request 2 mới |
| `refresh()`                 | server action         | client router cache re-render (comments sau khi thêm)       |

- Route handler webhook: `src/app/api/v1/revalidate/route.ts` (secret + zod, trả matrix 401/422/200).
- `POST likes` action xong gọi `updateTag('posts')` — viết xong thấy ngay.

**Opt-out chế độ:** `export const instant = false` ở layout/page — cho phép segment block trên dữ liệu live/session thay vì bắt Suspense khắp nơi. `(dashboard)` + `(auth)` dùng. Lưu ý: nó tắt **validation**, pass prerender vẫn chạy — code trong page vẫn phải không chạm `Date.now()`/uncached-read ngoài hole.

## Gotchas (đâm trúng thật)

1. **`Date.now()`/`new Date()` chạm shell = build error** (`blocking-prerender-current-time`). Đo thời gian trong demo → `performance.now()`. Prisma internals gọi `new Date()` → component Prisma cần `await connection()` trước call đầu (xem `/demos/prisma`).
2. **`revalidateTag` 2 argument ở 16** — viết `revalidateTag('max')` 1 arg là type error "Expected 2 arguments" (lỗi từng nằm im trong admin actions).
3. **Không nuốt bail-out của prerender**: đọc `request.url` trong try/catch → signal `NEXT_PRERENDER_INTERRUPTED` bị ăn mất → build treo sai lỗi. Raw parse ĐẶT NGOÀI try (xem `src/app/api/v1/posts/route.ts` + `lib/api.ts`).
4. **Soft-404**: dynamic route stream 200 shell trước → `/blog/unknown` trả HTTP 200 với `notFound()` UI kèm `meta robots noindex` — curl status check sẽ thấy 200, kiểm tra nội dung mới đúng.
5. **'use cache' wrapper KHÔNG được đọc session** — cached fn chạy lúc build/fill cache. Draft-gating nằm ở service (`getBySlug(slug, viewer?)`); wrapper cached gọi KHÔNG viewer nên không bao giờ leak draft.

## Links

- [05-server-actions-forms](./05-server-actions-forms.md) · [12-route-handlers-api](./12-route-handlers-api.md) · [18-gotchas-nextjs16](./18-gotchas-nextjs16.md)
