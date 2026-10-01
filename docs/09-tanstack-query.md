# 09 — TanStack Query (client data layer)

## Là gì & cung cấp gì

Cache/state async phía client: query có key, background refetch, infinite, mutation optimistic. Khi nào cần Query dù đã có RSC cache? **Dữ liệu theo người dùng, tương tác ghi liên tục, real-time-ish** — những gì "use cache" không tự giải.

## Cách project này dùng

- **Provider** `src/components/providers/query-provider.tsx` — `new QueryClient` trong `useState` (KHÔNG module singleton — SSR không share cache); devtools chỉ dev.
- **Keys** `src/lib/query-keys.ts` — registry phân cấp; `invalidateQueries({ queryKey: queryKeys.posts.all })` trúng mọi list/detail dưới nó. Test khoá shape trong `query-keys.test.ts`.
- **api-client** `src/lib/api-client.ts` — `apiFetch<T>` unwrap envelope `{ok, data|error}` → `ApiClientError` (code/status/isUnauthorized).
- **Infinite** `/demos/query/infinite` — `useInfiniteQuery` + cursor (GET /api/v1/posts), `IntersectionObserver` + rootMargin, `maxPages: 3` cắt đuôi.
- **Optimistic** `/demos/query/optimistic` — lifecycle đầy đủ: `onMutate` (cancelQueries + snapshot + patch) → `onError` (rollback snapshot + toast 401) → `onSettled` (invalidate, server truth thắng). Thử khi CHƯA đăng nhập để xem rollback thật.
- **Hydration** `/demos/query/hydration` — server prefetch **trực tiếp qua service** (fetch localhost trong prerender là không) → `dehydrate` → `HydrationBoundary` → client `useQuery` cùng key: data có sẵn lần render đầu. Hole nằm trong `<Suspense>` (cacheComponents).

## Gotchas

- Key hydration phải **khớp tuyệt đối** server/client — tách `hydratedListKey` export chung (`hydrated-list.tsx`).
- Data hydrated chứa ISO string (qua JSON) — serialize shape ở queryFn server cho khớp lần refetch (xem comment trong hydration page).
- `placeholderData: keepPreviousData` để page chuyển không nháy skeleton.

## Links

- [12-route-handlers-api](./12-route-handlers-api.md) · [10-zustand](./10-zustand.md)
