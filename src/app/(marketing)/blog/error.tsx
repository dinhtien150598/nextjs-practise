'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

/**
 * Route-level error boundary (Client Component).
 * Only render/thrown Server Component errors of THIS segment + children land here;
 * root layout errors go to global-error.tsx instead.
 */
export default function BlogError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Real app: report to Sentry/Axiom here. digest correlates server logs.
    console.error('[blog] segment error:', error);
  }, [error]);

  return (
    <Card className="border-destructive/40 mx-auto mt-12 max-w-lg">
      <CardHeader>
        <CardTitle className="text-destructive">Có lỗi khi tải blog</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-muted-foreground text-sm">
          {error.message || 'Lỗi không xác định từ server component.'}
        </p>
        <Button variant="outline" onClick={reset}>
          Thử lại (reset)
        </Button>
      </CardContent>
    </Card>
  );
}
