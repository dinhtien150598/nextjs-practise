'use client';

import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

/** Scoped boundary cho segment /demos/errors — reset remount các children. */
export default function ErrorsDemoError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Card className="border-destructive/40 mx-auto mt-12 max-w-lg">
      <CardHeader>
        <CardTitle className="text-destructive">
          Segment /demos/errors vừa throw
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-muted-foreground font-mono text-sm">
          {error.message}
        </p>
        <Button variant="outline" onClick={reset}>
          <RotateCcw data-icon="inline-start" /> Reset (render lại children)
        </Button>
      </CardContent>
    </Card>
  );
}
