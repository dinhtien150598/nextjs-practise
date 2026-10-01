'use server';

import { z } from 'zod';
import { refresh } from 'next/cache';
import type { FormActionState } from '@/lib/forms';
import { shopService } from '../services/shop.service';

/**
 * Server action đặt hàng — đối chiếu với createPostAction (Drizzle):
 * cùng pattern zod → service → refresh; chỉ khác ORM dưới repository.
 */
const orderSchema = z.object({
  productId: z.uuid(),
  quantity: z.coerce.number().int().min(1).max(10).default(1),
});

export async function placeOrderAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const parsed = orderSchema.safeParse({
    productId: formData.get('productId'),
    quantity: formData.get('quantity') ?? 1,
  });
  if (!parsed.success) {
    return { status: 'error', message: 'Dữ liệu đặt hàng không hợp lệ.' };
  }

  const result = await shopService.placeOrder([
    { productId: parsed.data.productId, quantity: parsed.data.quantity },
  ]);

  if (!result.ok) {
    return {
      status: 'error',
      message:
        result.error === 'EMPTY_CART'
          ? 'Giỏ trống.'
          : (result.detail ?? 'Hết hàng.'),
    };
  }

  refresh(); // orders list (uncached) render lại
  return {
    status: 'success',
    message: `Đã tạo đơn ${result.totalCents.toLocaleString('vi-VN')}₫`,
  };
}
