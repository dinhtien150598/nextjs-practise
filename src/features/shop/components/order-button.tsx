'use client';

import { useActionState } from 'react';
import { ShoppingCart } from 'lucide-react';
import { SubmitButton } from '@/components/common/submit-button';
import { initialFormState } from '@/lib/forms';
import { placeOrderAction } from '../actions/orders.actions';

type OrderButtonProps = {
  productId: string;
  disabled?: boolean;
};

/** 1 nút = 1 form = 1 đơn (quantity mặc định 1) — dùng useActionState. */
export function OrderButton({ productId, disabled }: OrderButtonProps) {
  const [state, formAction] = useActionState(
    placeOrderAction,
    initialFormState,
  );

  return (
    <form action={formAction} className="flex flex-col items-end gap-1">
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="quantity" value={1} />
      <SubmitButton size="sm" disabled={disabled}>
        <ShoppingCart className="size-4" aria-hidden />
        {disabled ? 'Hết hàng' : 'Đặt hàng'}
      </SubmitButton>
      {state.status === 'error' ? (
        <p className="text-destructive text-xs">{state.message}</p>
      ) : null}
      {state.status === 'success' ? (
        <p className="text-primary text-xs">{state.message}</p>
      ) : null}
    </form>
  );
}
