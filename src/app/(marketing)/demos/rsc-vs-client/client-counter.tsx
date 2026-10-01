'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';

export function ClientCounter() {
  const [count, setCount] = useState(0);

  return (
    <div className="flex items-center gap-3">
      <Button
        variant="outline"
        size="sm"
        onClick={() => setCount((c) => c - 1)}
      >
        −
      </Button>
      <span className="font-mono text-lg" aria-live="polite">
        {count}
      </span>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setCount((c) => c + 1)}
      >
        +
      </Button>
      <span className="text-muted-foreground text-xs">
        (state sống ở browser)
      </span>
    </div>
  );
}
