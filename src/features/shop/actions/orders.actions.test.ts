import { describe, expect, it, vi } from 'vitest';

/** placeOrderAction: zod → service → refresh, map kết quả ra FormActionState. */
const m = vi.hoisted(() => ({
  placeOrder: vi.fn(),
  refresh: vi.fn(),
}));

vi.mock('../services/shop.service', () => ({
  shopService: { placeOrder: m.placeOrder },
}));
vi.mock('next/cache', () => ({ refresh: m.refresh }));

import { placeOrderAction } from './orders.actions';

function formData(productId: string | null, quantity = '1') {
  const fd = new FormData();
  if (productId) fd.set('productId', productId);
  fd.set('quantity', quantity);
  return fd;
}

const UUID = '123e4567-e89b-42d3-a456-426614174000';

describe('placeOrderAction', () => {
  it('productId sai định dạng → error, service không bị gọi', async () => {
    const state = await placeOrderAction(
      { status: 'idle' },
      formData('not-uuid'),
    );

    expect(state.status).toBe('error');
    expect(m.placeOrder).not.toHaveBeenCalled();
    expect(m.refresh).not.toHaveBeenCalled();
  });

  it('service trả OUT_OF_STOCK → error với detail', async () => {
    m.placeOrder.mockResolvedValue({
      ok: false,
      error: 'OUT_OF_STOCK',
      detail: 'Chuột chỉ còn 2.',
    });

    const state = await placeOrderAction(
      { status: 'idle' },
      formData(UUID, '5'),
    );

    expect(state.status).toBe('error');
    expect(state.message).toContain('chỉ còn 2');
    expect(m.refresh).not.toHaveBeenCalled();
  });

  it('thành công → refresh + message tổng tiền', async () => {
    m.placeOrder.mockResolvedValue({
      ok: true,
      orderId: 'o1',
      totalCents: 900_000,
    });

    const state = await placeOrderAction({ status: 'idle' }, formData(UUID));

    expect(state.status).toBe('success');
    expect(state.message).toContain('900.000');
    expect(m.refresh).toHaveBeenCalled();
  });
});
