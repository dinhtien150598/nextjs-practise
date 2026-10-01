# 11 — React Hook Form + Zod (một schema, hai phía)

## Là gì & cung cấp gì

RHF quản form state perf-tốt (uncontrolled); zod là validator — và với **Standard Schema**, CÙNG một schema chạy cả client (resolver) lẫn server (action), không viết validate 2 lần.

## Cách project này dùng

- **Schema chung** `features/posts/schemas/post.schema.ts`: `createPostSchema` = source of truth cho title/slug/content/status/tagIds.
- **Client**: `post-form.tsx` — `useForm<CreatePostInput>({ resolver: standardSchemaResolver(createPostSchema) })` (import từ `@hookform/resolvers/standard-schema`).
- **Server**: action `createPostAction` safeParse cùng schema — client validation là UX, server là correctness.
- **fieldErrors round-trip**: action trả `fieldErrorsFromZod(error)` (`lib/forms.ts`, dựa `z.flattenError` zod 4) → form `setError(field, { message })` → lỗi hiện dưới đúng input. Test trọn vòng: `post-form.test.tsx`.
- **Server fieldErrors có priority**: slug trùng (PG 23505) không catch được ở client → map trong action trả fieldErrors.slug.

## Gotchas

- `watch()` của RHF dính rule `react(incompatible-library)` (React Compiler bỏ memo component) — disable có comment lý do ngay tại chỗ, KHÔNG dùng block disable.
- `z.coerce.number()` cho input số dạng query string; nhưng cẩn thận `coerce` ăn luôn `''` → 0. Với form field optional dùng `z.union` hoặc preprocess.
- zod 4: `z.uuid()` kiểm cả **variant bits** — chuỗi `11111111-...` KHÔNG hợp lệ (test từng fail vì dùng fake uuid).

## Links

- [05-server-actions-forms](./05-server-actions-forms.md) · [16-testing-vitest](./16-testing-vitest.md)
