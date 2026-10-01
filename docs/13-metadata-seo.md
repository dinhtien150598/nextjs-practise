# 13 — Metadata & SEO

## Là gì & cung cấp gì

Metadata API: export `metadata` / `generateMetadata` / `viewport` từ layout-page, file conventions (`opengraph-image.tsx`, `sitemap.ts`, `robots.ts`, `manifest.ts`) — Next sinh toàn bộ `<head>`.

## Cách project này dùng

- **Root** `src/app/layout.tsx`: `metadataBase` (resolve URL tương đối), `title.template: '%s · NextJsPractise'` (mọi page chỉ khai `title` ngắn), openGraph site-level. **`viewport` là export RIÊNG** — gộp vào `metadata` là type error: `themeColor` 2 scheme + `colorScheme`.
- **Động** `blog/[slug]/page.tsx`: `generateMetadata` qua CACHED query (draft → title generic, không leak), kèm `alternates.canonical`, `openGraph.type: 'article'` (publishedTime/authors/tags), `twitter.card`.
- **OG image** `blog/[slug]/opengraph-image.tsx`: `next/og` `ImageResponse` 1200×630, **async params** (await), render lúc build cho static params. Next TỰ wire vào `og:image` với filename có content-hash — test bằng cách lấy URL trong HTML chứ không curl `/opengraph-image` trần.
- **sitemap.ts**: đọc qua cached read model → prerender được lúc build. `robots.ts`: disallow dashboard/api/auth. `manifest.ts`: PWA tối thiểu.
- **JSON-LD**: `<script type="application/ld+json">` trong cached shell của blog post (BlogPosting) — validate bằng Rich Results Test.

## Gotchas

- File `opengraph-image.tsx` KHÔNG serve tại path đó nguyên trạng — URL thật có hash, lấy từ `og:image` trong HTML.
- Font mặc định của ImageResponse render được tiếng Việt (Noto Sans) — đã verify ảnh 1200×630 chuẩn dấu.
- `generateMetadata` chạy SEPARATE với page — draft preview (streamed hole) không ảnh hưởng metadata; chấp nhận lệch, có comment tại chỗ.

## Links

- [04-caching-cache-components](./04-caching-cache-components.md) · [14-image-font](./14-image-font.md)
