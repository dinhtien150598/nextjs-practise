# 06 — Tailwind CSS v4 + shadcn/ui (base-nova)

## Là gì & cung cấp gì

Tailwind v4 bỏ `tailwind.config.js` — cấu hình bằng CSS (`@theme` trong `globals.css`). shadcn/ui style **base-nova** của Next 16: primitives **Base UI** (`@base-ui/react`, prop `render` thay Radix `asChild`), package `cn` thay clsx+tailwind-merge.

## Cách project này dùng

- **Tokens**: `src/app/globals.css` — `@theme inline` map `--color-*`, font (`--font-heading` fixed mapping tới Playfair), radius. Dark mode qua `next-themes` class strategy + `@custom-variant dark`.
- **Components**: `src/components/ui/*` — output shadcn nguyên bản, **không sửa tay** (đã đưa vào oxlint ignorePatterns: `label.tsx` generated từng dính jsx-a11y).
- **`render` prop (Base UI)**: `Button render={<Link href="..." />}` — nút mà là link, semantics đúng, không bọc Link quanh Button.
- **Icons lucide-react**: brand icons (Github...) ĐÃ BỊ XÓA khỏi lucide — dùng icon thay thế (Fingerprint...), không tra lại icon cũ.
- Font: `next/font` trong `src/app/layout.tsx` — `variable: '--font-sans' | '--font-heading'`, self-host, zero CLS. Chi tiết [14-image-font](./14-image-font.md).

## Gotchas

- Thiếu mapping `--font-heading` trong `@theme inline` → class `font-heading` im lặng không có gì (từng fix trong P1).
- Package `cn` của base-nova export hàm `cn`; `src/lib/utils.ts` chỉ re-export — muốn format dùng `formatDate`, `slugify` cùng file đó.
- Dark mode: nhớ `suppressHydrationWarning` trên `<html>` — next-themes set class sau hydration.

## Links

- [14-image-font](./14-image-font.md) · [01-project-structure](./01-project-structure.md)
