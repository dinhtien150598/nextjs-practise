# 10 — Zustand (client store)

## Là gì & cung cấp gì

Store ngoài React, không Provider, selector-based re-render. Dùng cho **UI state dùng chung** (draft form, preferences) — khác TanStack Query (server state).

## Cách project này dùng

- **Store đơn giản** `src/stores/demo-store.ts` — counter + field `noise` (lạ độc): để chứng minh selector granularity trong `/demos/zustand`.
- **`useShallow`** — selector trả object cần bọc: `useCounterStore(useShallow((s) => ({ count: s.count, step: s.step })))`. Demo so 3 widget memo: primitive selector (chỉ re-render khi step đổi) vs object thô (re-render cả khi noise++) vs useShallow (bỏ qua noise).
- **Persist** `src/stores/settings-store.ts` — draft autosave `/dashboard/settings`: localStorage mỗi `set`, debounce 800ms + dirty ref chặn stamp lúc mount. Production variant: đổi `markDraftSaved` thành PATCH API — component không đổi.
- **Render-count instrumentation** (demo-only): `useRenderCount` viết ref DURING render kèm `eslint-disable react-hooks/refs` — rule cấm đúng, demo chấp nhận có chủ đích, KHÔNG copy vào app code.

## Gotchas

- Selector trả object mới mỗi lần = re-render vô hạn cảnh báo (zustand v5 dùng `useSyncExternalStore`) — luôn dùng `useShallow` cho object.
- Persist lưu DATA (function tự bị bỏ); đổi shape → bump `version` + `migrate`.
- Store import trong server component vô nghĩa — dùng trong client thôi.

## Links

- [09-tanstack-query](./09-tanstack-query.md) · [11-react-hook-form-zod](./11-react-hook-form-zod.md)
