import type { Prisma } from '@/generated/prisma/client';

/**
 * Types INFER từ Prisma client (không hand-write) — khác Drizzle ở chỗ
 * generated types có sẵn model + include shapes.
 */
export type ShopCategoryWithChildren = Prisma.ShopCategoryGetPayload<{
  include: { children: { include: { products: true } }; products: true };
}>;

export type ShopProduct = Prisma.ShopProductGetPayload<{
  include: { category: true };
}>;

export type ShopOrderWithItems = Prisma.ShopOrderGetPayload<{
  include: { items: { include: { product: true } } };
}>;

export type CheckoutResult =
  | { ok: true; orderId: string; totalCents: number }
  | { ok: false; error: 'EMPTY_CART' | 'OUT_OF_STOCK'; detail?: string };

/** format giá VND từ cents — cents ở đây giữ nguyên đơn vị VND nhỏ nhất. */
export function formatVnd(cents: number): string {
  return new Intl.NumberFormat('vi-VN').format(cents) + '₫';
}
