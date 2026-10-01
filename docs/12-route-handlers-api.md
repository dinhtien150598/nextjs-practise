# 12 — Route Handlers (API layer /api/v1)

## Là gì & cung cấp gì

HTTP API thật trong Next (mirror REST module bên NestJS): route handlers + zod parse + envelope `{ ok, data | error }` + error mapping theo status.

## Cách project này dùng

**Endpoint hiện có** (`src/app/api/v1/`):

| Route                    | Phương thức | Auth                               |
| ------------------------ | ----------- | ---------------------------------- |
| `/health`                | GET         | public (DB chết → 503 `degraded`)  |
| `/posts`                 | GET         | public, cursor pagination          |
| `/posts/[slug]`          | GET         | optional (draft 404 với anonymous) |
| `/posts/[slug]/comments` | GET/POST    | GET public · POST session          |
| `/posts/[slug]/likes`    | POST        | session (401 envelope)             |
| `/auth/[...all]`         | *           | Better Auth mount                  |
| `/revalidate`            | POST        | secret header                      |

**Envelope + errors** (`src/lib/errors.ts`): `ApiError(code, message, details?)` + `ERROR_STATUS` map + 2 helper `apiOk(data)` / `apiFailure(error)`. Handler chuẩn:

```ts
export async function GET(request: Request, context: RouteContext<'/...'>) {
  const raw = readSearchParams(request); // NGOÀI try — bail prerender phải propagate
  try {
    const input = parseSearchParams(raw, schema);
    return apiOk(await service(input));
  } catch (error) {
    return apiFailure(error); // ApiError → status đúng; lạ → 500 không lộ chi tiết
  }
}
```

**Optional auth trong handler**: `const viewer = toViewer(await getSessionUser())` — truyền vào service, service quyết định visibility (posts/[slug] draft rule).

**Tests gọi thẳng handler function** (`src/app/api/v1/**/route.test.ts`): `vi.hoisted` tạo mocks → `vi.mock` module boundary → `await GET(new Request('http://localhost/...'))` → assert envelope + status. Không network, không DB — 11 test chạy <1s.

## Gotchas

- **2 bước parse query** (raw ngoài try, schema trong try) — gộp 1 bước hoặc nuốt lỗi bail-out prerender hoặc trả 500 thay 422. Chi tiết + lý do tại `lib/api.ts`.
- Route handler **được Next prerender thử lúc build** — mọi handler đọc `request.url`/cookies tự chuyển dynamic nhờ bail-out; đừng can thiệp vào signal đó.
- `Response.json` trả `satisfies ApiEnvelope<T>` để type check cả hai phía.
- POST comments test: body không phải JSON → 400 `BAD_REQUEST` (catch riêng trong `parseJsonBody`).

## Links

- [04-caching-cache-components](./04-caching-cache-components.md) · [16-testing-vitest](./16-testing-vitest.md)
