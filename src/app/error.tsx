'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';

/** Root segment error boundary — wraps everything inside the root layout. */
export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[root] segment error:', error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <h1 className="font-heading text-2xl font-bold">Lỗi render</h1>
      <p className="text-muted-foreground max-w-md font-mono text-sm">
        {error.message}
      </p>
      <Button variant="outline" onClick={reset}>
        Thử lại
      </Button>
    </div>
  );
}
