import 'server-only';

import { prisma } from '@/server/db/prisma';
import type {
  CheckoutResult,
  ShopCategoryWithChildren,
  ShopOrderWithItems,
} from '../shop.types';

/**
 * Prisma-flavoured data access cho shop demo. So sánh với post.repository
 * (Drizzle): cùng tầng kiến trúc, cú pháp include/nested-write khác.
 */
export const shopRepository = {
  /** Category tree (self-relation) + products — 1 query với include lồng. */
  async findCategoriesWithProducts(): Promise<ShopCategoryWithChildren[]> {
    return prisma.shopCategory.findMany({
      include: {
        products: true,
        children: { include: { products: true } },
        parent: { select: { name: true } },
      },
      orderBy: { createdAt: 'asc' },
    });
  },

  async findRecentOrders(limit = 5): Promise<ShopOrderWithItems[]> {
    return prisma.shopOrder.findMany({
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  },

  /**
   * Interactive $transaction — placed order phải: đủ stock từng item,
   * trừ stock + tạo order + items ATOMICALLY. Giống db.transaction của
   * Drizzle; khác ở nested-create (không cần insert 2 bước).
   */
  async checkout(
    items: { productId: string; quantity: number }[],
  ): Promise<CheckoutResult> {
    if (items.length === 0) {
      return { ok: false, error: 'EMPTY_CART' };
    }

    return prisma.$transaction(async (tx) => {
      const products = await Promise.all(
        items.map((item) =>
          tx.shopProduct.findUnique({ where: { id: item.productId } }),
        ),
      );

      for (const [index, product] of products.entries()) {
        const wanted = items[index].quantity;
        if (!product) {
          return {
            ok: false,
            error: 'OUT_OF_STOCK',
            detail: 'Sản phẩm không tồn tại.',
          };
        }
        if (product.stock < wanted) {
          return {
            ok: false,
            error: 'OUT_OF_STOCK',
            detail: `${product.name} chỉ còn ${product.stock}.`,
          };
        }
      }

      let totalCents = 0;
      const orderItems = items.map((item, index) => {
        const product = products[index];
        totalCents += product!.priceCents * item.quantity;
        return {
          productId: product!.id,
          quantity: item.quantity,
          unitPriceCents: product!.priceCents,
        };
      });

      for (const item of items) {
        await tx.shopProduct.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      const order = await tx.shopOrder.create({
        data: {
          status: 'PENDING',
          totalCents,
          items: { create: orderItems },
        },
      });

      return { ok: true, orderId: order.id, totalCents };
    });
  },
};
