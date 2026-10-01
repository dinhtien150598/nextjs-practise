import { describe, expect, it, vi } from 'vitest';

/** Shop service: proxy mỏng qua repository — giữ hợp đồng cho action/page. */
const repo = vi.hoisted(() => ({
  findCategoriesWithProducts: vi.fn(),
  findRecentOrders: vi.fn(),
  checkout: vi.fn(),
}));

vi.mock('../repository/shop.repository', () => ({ shopRepository: repo }));

import { shopService } from './shop.service';

describe('shopService', () => {
  it('getCatalog / getRecentOrders / placeOrder forward đúng tham số', async () => {
    await shopService.getCatalog();
    expect(repo.findCategoriesWithProducts).toHaveBeenCalled();

    await shopService.getRecentOrders(7);
    expect(repo.findRecentOrders).toHaveBeenCalledWith(7);

    const items = [{ productId: 'p1', quantity: 1 }];
    await shopService.placeOrder(items);
    expect(repo.checkout).toHaveBeenCalledWith(items);
  });
});
