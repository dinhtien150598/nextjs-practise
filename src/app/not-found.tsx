import Link from 'next/link';
import { Compass } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <Compass className="text-muted-foreground size-12" aria-hidden />
      <h1 className="font-heading text-3xl font-bold">
        404 — không tìm thấy trang
      </h1>
      <p className="text-muted-foreground max-w-md">
        Route bạn cần không tồn tại (hoặc dữ liệu đã gọi notFound()). Đây là
        root not-found.tsx — mỗi segment có thể có not-found riêng của nó.
      </p>
      <Button render={<Link href="/" />}>Về trang chủ</Button>
    </div>
  );
}
