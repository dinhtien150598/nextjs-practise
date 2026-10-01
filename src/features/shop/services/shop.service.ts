import 'server-only';

import { shopRepository } from '../repository/shop.repository';
import type {
  ShopCategoryWithChildren,
  ShopOrderWithItems,
} from '../shop.types';

/** Business rules cho shop — mỏng hiện tại, là nơi thêm rule sau này. */
export const shopService = {
  async getCatalog(): Promise<ShopCategoryWithChildren[]> {
    return shopRepository.findCategoriesWithProducts();
  },

  async getRecentOrders(limit?: number): Promise<ShopOrderWithItems[]> {
    return shopRepository.findRecentOrders(limit);
  },

  async placeOrder(items: { productId: string; quantity: number }[]) {
    return shopRepository.checkout(items);
  },
};
