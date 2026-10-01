'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';

/**
 * Last-resort boundary: catches errors from the ROOT LAYOUT itself.
 * Must render its own <html>/<body> — no layout wraps it.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[global] error:', error);
  }, [error]);

  return (
    <html lang="vi">
      <body className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
        <h1 className="text-2xl font-bold">Ứng dụng gặp lỗi nghiêm trọng</h1>
        <p className="max-w-md font-mono text-sm break-all">{error.message}</p>
        <Button variant="outline" onClick={reset}>
          Tải lại ứng dụng
        </Button>
      </body>
    </html>
  );
}
