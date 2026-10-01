# 03 — Server vs Client Components

## Là gì & cung cấp gì

RSC chạy trên server, không ship JS; Client Component (`'use client'`) có state/event, được serialize từ server qua **RSC payload**. Ranh giới là mọi thứ truyền qua props phải serialize được.

## Cách project này dùng

- **Server mặc định**; `'use client'` chỉ ở: form tương tác (`post-form`, `comment-form`), widget có state (`like-button`, `order-button`), provider, demo pages.
- **Cây client nhỏ nhất**: client component nhận prop đã render sẵn từ server. VD `LikeButton` nhận `initialLiked/initialCount` — logic đọc DB nằm ở `like-section.tsx` (server, async) rồi bọc trong `<Suspense>` (xem `blog/[slug]/page.tsx`).
- **Async component gọi trực tiếp trong test**: `const jsx = await LikeSection({ postId }); render(jsx)` — server component chỉ là function (xem `like-section.test.tsx`).
- **`server-only` package**: mọi module trong `src/server/` + `lib/env/server.ts` import nó → client lỡ import là build error (không phải runtime surprise).

## Serialize gì được qua ranh giới?

| OK                                        | KHÔNG                                  |
| ----------------------------------------- | -------------------------------------- |
| string, number, Date, plain object/arrays | Function, class instance phức tạp      |
| JSX (children pattern)                    | Symbol, Map/Set (phiên bản gần ổn hơn) |
| Promise (stream qua Suspense)             | Circular ref                           |

Trong repo: server actions truyền qua props (`action={createPostAction}`) OK vì server action là **reference**, không phải closure.

## Gotchas

- **`new Date()` trong client component → hydration mismatch** (giờ server ≠ giờ client). Demo `/demos/errors/slow` dùng `performance.now()` + disable comment — `Date.now()` là **build error** dưới cacheComponents nếu chạm shell (xem [04](./04-caching-cache-components.md)).
- Prisma internally gọi `new Date()` — component nào chạm Prisma mà muốn stream cần `await connection()` TRƯỚC call (xem `src/app/demos/prisma/page.tsx`, lý do trong [17](./17-prisma-vs-drizzle.md)).
- Import type từ module server-only thì OK (type bị xoá lúc build); import GIÁ TRỊ thì error.

## Links

- [04-caching-cache-components](./04-caching-cache-components.md) · [05-server-actions-forms](./05-server-actions-forms.md)
