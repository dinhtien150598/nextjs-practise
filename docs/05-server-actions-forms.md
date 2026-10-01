# 05 — Server Actions & Forms

## Là gì & cung cấp gì

Server Action = hàm `'use server'` chạy trên server, gọi trực tiếp từ client (thay REST cho mutation trong app). Ghép với form qua `useActionState` / `useFormStatus` / `useOptimistic`, hoặc RHF cho form giàu UX.

## Cách project này dùng

**Một hợp đồng state chung** — `src/lib/forms.ts`:

```ts
FormActionState = { status: 'idle'|'success'|'error', message?, fieldErrors? }
```

| Pattern                                    | File mẫu                                   | Ghi chú                                                              |
| ------------------------------------------ | ------------------------------------------ | -------------------------------------------------------------------- |
| `useActionState` (progressive enhancement) | `comments.actions.ts` + `comment-form.tsx` | form chạy được cả khi chưa hydration                                 |
| `useFormStatus` (nút submit dùng chung)    | `components/common/submit-button.tsx`      | tự biết pending, không prop-drilling                                 |
| `useOptimistic`                            | `like-button.tsx`                          | UI flip trong transition, action throw = tự rollback                 |
| RHF + zod chung schema                     | `post-form.tsx` + `post.schema.ts`         | `standardSchemaResolver(createPostSchema)` — client UX, server truth |
| `<form action={fn}>` thuần (không state)   | `deletePostAction`, admin actions          | trả void, không cần useActionState                                   |

**Transaction demo**: `createWithTags` (`post.repository.ts`) — insert post + tag links trong `db.transaction`; tagId sai → FK violation roll back cả post.

## Luật bảo mật action (quan trọng nhất)

Action là **endpoint độc lập** — page được guard không có nghĩa action được guard. Trong repo mọi action tự resolve session:

```ts
export async function createPostAction(_prev, formData) {
  const user = await requireUser('/dashboard/posts/new'); // guard TRƯỚC parse
  ...
}
```

Ownership scoping nằm ở **WHERE của query** (xem `post.repository.update/softDelete` nhận `actor: {id, role}`) — không filter JS sau khi query. Admin actions 2 tầng: `requireAdmin()` rồi `auth.api.*` (Better Auth tự verify lại role).

## Gotchas

- `redirect()` ném lỗi đặc biệt (NEXT_REDIRECT) — không đặt trong try/catch.
- Slug trùng: bắt Postgres error code **23505** trong catch → trả `fieldErrors.slug` (xem `posts.actions.ts`).
- `String(formData.get('x'))` dính lint `no-base-to-string` (File thành '[object File]') — dùng `formString()` trong `lib/forms.ts`.
- Sau mutation ảnh hưởng cached read → `updateTag()` ngay trong action (xem [04](./04-caching-cache-components.md)).

## Links

- [11-react-hook-form-zod](./11-react-hook-form-zod.md) · [08-better-auth](./08-better-auth.md)
