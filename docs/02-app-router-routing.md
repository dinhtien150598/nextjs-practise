# 02 — App Router: routing, layouts, special files

## Là gì & cung cấp gì

Routing theo file-system của App Router: route group `(name)` không đổi URL, layout bọc bền, và các file đặc biệt `loading/error/not-found/default/proxy`.

## Cách project này dùng

| Pattern                 | Ở đâu                                                            | Ghi chú                                                                     |
| ----------------------- | ---------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Route group             | `(marketing)` `(auth)` `(dashboard)` `(overview)`                | mỗi group một "chế độ render" riêng                                         |
| `loading.tsx`           | blog list, mỗi slot @analytics/@notifications                    | = Suspense boundary tự động                                                 |
| `error.tsx`             | mọi tầng + `global-error.tsx`                                    | nhận `reset()` để retry                                                     |
| `not-found.tsx`         | root, blog/[slug], demos/errors                                  | `notFound()` gọi tới file GẦN NHẤT                                          |
| **Parallel routes**     | `(dashboard)/dashboard/(overview)/@analytics` + `@notifications` | slot stream độc lập, layout ghép ở `(overview)/layout.tsx`                  |
| **Intercepting routes** | `demos/feed/@modal/(.)photo/[id]`                                | soft-nav = modal trên feed; hard-nav = trang thật. `(.)` = cùng cấp segment |
| **`proxy.ts`**          | `src/proxy.ts`                                                   | ex-middleware; named export `proxy` + `config.matcher`; chỉ nodejs runtime  |

- **default.tsx BẮT BUỘC cho mỗi slot** ở Next 16 — thiếu, hard-nav sang route không khớp slot sẽ hỏng. Xem `@analytics/default.tsx`.
- Intercepting + `generateStaticParams`: route bị intercept (`(.)photo/[id]`) cũng cần static params nếu page thật có — cả hai file đều export.
- Dynamic route type: dùng `PageProps<'/blog/[slug]'>` / `RouteContext<'/api/v1/posts/[slug]'>` từ `next typegen` — params là **Promise**, luôn `await`.

## Gotchas (đâm trúng thật)

1. **`LayoutProps<'/(marketing)'>` không tồn tại** — route group không có URL key trong typegen → layout của group dùng inline props type.
2. **`.next/dev/types` cũ kẹt module đã xoá** → `tsc` báo lỗi file đã không còn. Fix: `rm -rf .next && pnpm exec next typegen`.
3. `proxy.ts` không dùng để VERIFY session (không có DB) — nó chỉ check **cookie presence** làm gate rẻ; verify thật nằm ở `(dashboard)/layout.tsx` (`requireUser`).
4. Đổi kiểu navigation đổi hành vi intercepted route: `<Link>` = modal, F5/direct URL = page — thiết kế UX xung quanh điều này.

## Links

- [04-caching-cache-components](./04-caching-cache-components.md) · [08-better-auth](./08-better-auth.md)
