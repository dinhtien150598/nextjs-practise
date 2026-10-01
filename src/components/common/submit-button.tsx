'use client';

import { Loader2 } from 'lucide-react';
import { useFormStatus } from 'react-dom';
import type { ComponentProps } from 'react';
import { Button } from '@/components/ui/button';

/**
 * Submit button that reads pending state from the surrounding <form>.
 * Works with server actions AND route-handler form submissions —
 * zero props drilling, zero manual useState for "isSubmitting".
 * Must be rendered INSIDE the <form> it tracks.
 */
export function SubmitButton({
  children,
  ...props
}: ComponentProps<typeof Button>) {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" aria-disabled={pending} {...props}>
      {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
      {children}
    </Button>
  );
}
