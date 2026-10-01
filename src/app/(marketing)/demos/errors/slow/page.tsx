import { CheckCircle2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default async function SlowPage() {
  // Artificial latency để thấy loading.tsx.
  await new Promise((resolve) => setTimeout(resolve, 2000));

  return (
    <Card className="mx-auto mt-12 max-w-lg">
      <CardHeader>
        <CardTitle className="font-heading">Render xong sau 2 giây</CardTitle>
      </CardHeader>
      <CardContent className="text-muted-foreground space-y-2 text-sm">
        <p className="inline-flex items-center gap-2">
          <CheckCircle2 className="text-primary size-4" aria-hidden /> Trong 2
          giây đó bạn thấy loading.tsx của segment này (Suspense fallback, ship
          cùng shell tĩnh).
        </p>
        <p>
          Lưu ý: chỉ segment này thay thế bằng fallback, header/layout vẫn đứng
          yên — khác hẳn SPA loading toàn trang.
        </p>
      </CardContent>
    </Card>
  );
}
