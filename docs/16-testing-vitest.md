# 16 — Testing (Vitest + RTL)

## Là gì & cung cấp gì

Suite 25 file / 92 test: unit (schema/lib), service (fake repo), route handler (gọi thẳng function), component (RTL), integration (DB thật). Coverage threshold 70% trên `src/features` + `src/lib` — đạt 83/74/80/84.

## Cấu hình (`vitest.config.ts`)

- `environment: jsdom` + `globals` + setup file; alias `'server-only'` → **stub rỗng** (`src/tests/stubs/server-only.ts`) — test chạy ngoài Next, Next build thì resolve bản thật (giữ guard).
- Setup load `.env` bằng `process.loadEnvFile('.env')` (cwd-based) TRƯỚC mọi import — int test build Drizzle client lúc import.
- Coverage: v8 provider, include `features`+`lib`, exclude tests + `auth-client.ts` (browser-only); `pnpm test:cov`.

## Các pattern trong repo

| Pattern             | File mẫu                      | Kỹ thuật                                                              |
| ------------------- | ----------------------------- | --------------------------------------------------------------------- |
| Schema test         | `post.schema.test.ts`         | safeParse + z.flattenError shape                                      |
| Service + fake repo | `posts.service.test.ts`       | `vi.hoisted` + `vi.mock('./post.repository')` — draft-gating matrix   |
| Action test         | `posts.actions.test.ts`       | mock session/next-cache/next-navigation; assert guard chạy TRƯỚC repo |
| Route handler       | `route.test.ts` (api)         | `await GET(new Request(...))` + assert envelope                       |
| Component           | `post-form.test.tsx`          | RHF flow thật: fill → submit → action mock nhận FormData              |
| Async server comp   | `like-section.test.tsx`       | `const jsx = await Comp(props); render(jsx)`                          |
| Integration         | `post.repository.int.test.ts` | DB thật qua `createDb`, hard-delete remnant trong `beforeAll`         |

**`vi.hoisted` bắt buộc** khi mock factory cần tham chiếu mock — `vi.mock` hoist lên trước khai báo thường. Mock `next/headers` cần `headers: vi.fn(async () => new Headers(...))` nếu action đọc headers.

## Gotchas

- zod 4 `z.uuid()` từ chối uuid fake (variant bits) — dùng uuid v4 thật trong fixture.
- Component chỉ hiện `message` khi `status === 'success'` — mock state phải khớp render rule, không phải cứ có message là hiện.
- Int test soft-delete row giữ unique slug → chạy lần 2 văng duplicate key: dọn remnant trước.
- RTL `getByRole('button', { name })` — name là accessible name (aria-label/text), không phải prop cũ.

## Links

- [07-drizzle](./07-drizzle.md) · [11-react-hook-form-zod](./11-react-hook-form-zod.md)
