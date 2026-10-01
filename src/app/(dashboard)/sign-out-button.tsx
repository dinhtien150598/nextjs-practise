'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { authClient } from '@/lib/auth-client';

/**
 * Sign-out via the auth client, then a hard router.refresh so every cached
 * RSC on screen re-renders without the session.
 */
export function SignOutButton({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleSignOut() {
    startTransition(async () => {
      await authClient.signOut();
      router.push('/');
      router.refresh();
    });
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleSignOut}
      disabled={pending}
      className="justify-start"
    >
      {pending ? 'Đang thoát…' : children}
    </Button>
  );
}
