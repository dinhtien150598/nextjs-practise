'use client';

import { useState } from 'react';
import { Bomb } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function CrashButton() {
  const [crash, setCrash] = useState(false);

  if (crash) {
    // Error boundary của segment sẽ bắt lỗi này.
    throw new Error('Boom! Lỗi chủ đích từ CrashButton (demo error boundary)');
  }

  return (
    <Button variant="destructive" size="sm" onClick={() => setCrash(true)}>
      <Bomb data-icon="inline-start" /> Gây lỗi ngay
    </Button>
  );
}
