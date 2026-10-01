import Link from 'next/link';
import { Button } from '@/components/ui/button';

/** Scoped not-found: chỉ các route con của /demos/errors dùng nó. */
export default function ErrorsDemoNotFound() {
  return (
    <div className="flex flex-col items-center gap-4 py-24 text-center">
      <h1 className="font-heading text-2xl font-bold">
        notFound() đã gọi tại /demos/errors/*
      </h1>
      <p className="text-muted-foreground text-sm">
        Segment này có not-found.tsx riêng — chiếm ưu tiên trước root not-found.
      </p>
      <Button variant="outline" render={<Link href="/demos/errors" />}>
        ← Về demo errors
      </Button>
    </div>
  );
}
