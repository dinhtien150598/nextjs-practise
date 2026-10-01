# 14 — next/image · next/font · code-splitting

## Là gì & cung cấp gì

Ảnh tối ưu (optimizer + srcset + lazy mặc định), font self-host không CLS, và `next/dynamic` tách chunk JS nặng.

## Cách project này dùng (`/demos/image-font`)

- **Static import** ảnh (`import img from './x.png'`) → Next tự biết width/height (không CLS) + sinh srcset. Ảnh demo sinh bằng PNG writer thuần node (`public/images/`).
- **Audit rules**: `priority` CHỈ cho ảnh đầu màn hình đầu tiên (LCP — demo đặt 1 cái duy nhất); `sizes` LUÔN khai báo khi dùng responsive/fill; `quality` mặc định 75 (Next 16 whitelist `images.qualities` nếu cần chỉnh).
- **next/font**: `layout.tsx` khai Inter (`--font-sans`) + Playfair (`--font-heading`), class qua `variable` — KHÔNG request Google Fonts lúc runtime.
- **`next/dynamic`**: `dynamic(() => import('./heavy-chart'), { ssr: false, loading: Skeleton })` — chunk chỉ tải khi mount; demo có nút toggle để xem Network tab.

## Bundle analysis (đã verify từng bước)

- `pnpm analyze` = `ANALYZE=true next build --webpack` → `.next/analyze/{client,edge,nodejs}.html`.
- **Turbopack build KHÔNG có webpack stats** — analyzer tự cảnh báo "not compatible with Turbopack". `next experimental-analyze` (tool Turbopack-native) còn treo tại thời điểm test → giữ script placeholder `analyze:turbopack`.
- Webpack build từ chối `experimental.turbopackRustReactCompiler` → flag được conditionalize theo env trong `next.config.ts`.

## Gotchas

- `<svg role="img">` dính jsx-a11y `prefer-tag-over-role` — dùng `<title>` con thay.
- Ảnh optimizer URL: `/_next/image?url=...&w=...&q=75` — w chỉ nhận các bước chuẩn; quality lạ cần config.
- dynamic import + ssr:false trong server component không được — page demo là client component.

## Links

- [13-metadata-seo](./13-metadata-seo.md) · [12-app-router-routing](./02-app-router-routing.md)
