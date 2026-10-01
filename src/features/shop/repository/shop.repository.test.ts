import { describe, expect, it, vi } from 'vitest';

/**
 * Shop repository với FAKE prisma — trọng tâm là luồng $transaction của
 * checkout: guard EMPTY_CART / OUT_OF_STOCK chạy TRƯỚC ghi, success thì
 * decrement stock + create order lồng items.
 */
const product = {
  findUnique: vi.fn(),
  update: vi.fn(),
};

const order = {
  create: vi.fn(),
  findMany: vi.fn(),
};

const category = {
  findMany: vi.fn(),
  findUnique: vi.fn(),
};

// tx = chính client mock — prisma $transaction(interactive) nhận callback(tx)
const tx = { shopProduct: product, shopOrder: order, shopCategory: category };

const m = vi.hoisted(() => ({ prisma: {} as Record<string, unknown> }));

vi.mock('@/server/db/prisma', () => ({ prisma: m.prisma }));

import { shopRepository } from './shop.repository';

Object.assign(m.prisma, {
  shopCategory: category,
  shopOrder: order,
  shopProduct: product,
  $transaction: vi.fn(async (callback: (tx: unknown) => unknown) =>
    callback(tx),
  ),
});

const PRODUCT_OK = {
  id: 'p1',
  name: 'Chuột',
  slug: 'chuot',
  priceCents: 450_000,
  stock: 10,
  categoryId: 'c1',
  createdAt: new Date(),
};

describe('shopRepository.checkout', () => {
  it('EMPTY_CART — giỏ trống, không mở transaction', async () => {
    const result = await shopRepository.checkout([]);

    expect(result).toEqual({ ok: false, error: 'EMPTY_CART' });
    expect(m.prisma.$transaction).not.toHaveBeenCalled();
  });

  it('OUT_OF_STOCK — sản phẩm không tồn tại', async () => {
    product.findUnique.mockResolvedValue(null);

    const result = await shopRepository.checkout([
      { productId: 'missing', quantity: 1 },
    ]);

    expect(result).toMatchObject({ ok: false, error: 'OUT_OF_STOCK' });
    expect((result as { detail?: string }).detail).toContain('không tồn tại');
  });

  it('OUT_OF_STOCK — tồn kho không đủ, kèm detail tên + số lượng', async () => {
    product.findUnique.mockResolvedValue({ ...PRODUCT_OK, stock: 2 });

    const result = await shopRepository.checkout([
      { productId: 'p1', quantity: 5 },
    ]);

    expect(result).toMatchObject({ ok: false, error: 'OUT_OF_STOCK' });
    expect((result as { detail?: string }).detail).toContain('Chuột chỉ còn 2');
    expect(product.update).not.toHaveBeenCalled(); // guard TRƯỚC ghi
  });

  it('thành công — decrement stock + tạo order lồng items + tổng đúng', async () => {
    product.findUnique.mockResolvedValue(PRODUCT_OK);
    order.create.mockResolvedValue({ id: 'o1', totalCents: 900_000 });

    const result = await shopRepository.checkout([
      { productId: 'p1', quantity: 2 },
    ]);

    expect(result).toEqual({ ok: true, orderId: 'o1', totalCents: 900_000 });
    expect(product.update).toHaveBeenCalledWith({
      where: { id: 'p1' },
      data: { stock: { decrement: 2 } },
    });
    expect(order.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        status: 'PENDING',
        totalCents: 900_000,
        items: {
          create: [{ productId: 'p1', quantity: 2, unitPriceCents: 450_000 }],
        },
      }),
    });
  });
});

describe('shopRepository reads', () => {
  it('findCategoriesWithProducts include lồng parent + children', async () => {
    category.findMany.mockResolvedValue([]);

    await shopRepository.findCategoriesWithProducts();

    expect(category.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        include: expect.objectContaining({
          products: true,
          children: expect.anything(),
          parent: { select: { name: true } },
        }),
      }),
    );
  });

  it('findRecentOrders nhận limit', async () => {
    order.findMany.mockResolvedValue([]);

    await shopRepository.findRecentOrders(3);
    expect(order.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ take: 3 }),
    );
  });
});
