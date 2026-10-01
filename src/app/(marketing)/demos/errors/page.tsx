import type { Metadata } from 'next';
import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';
import { PageHeader } from '@/components/common/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CrashButton } from './crash-button';

export const metadata: Metadata = {
  title: 'Error & Not-found Boundaries',
};

export default function ErrorsDemoPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Error & Not-found Boundaries"
        description="Next.js xử lý lỗi theo segment: error.tsx bắt throw, not-found.tsx bắt notFound(), loading.tsx che đoạn render chậm. Mỗi tầng route có thể tự khai báo."
      />
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-base">
              1. Throw → error.tsx
            </CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground space-y-3 text-sm">
            <p>
              Button bên dưới set state gây throw trong render — error.tsx của
              segment /demos/errors bắt, hiện UI fallback với nút reset.
            </p>
            <CrashButton />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-base">
              2. notFound()
            </CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground space-y-3 text-sm">
            <p>
              Trang /demos/errors/boom gọi notFound() trong Server Component →
              render not-found.tsx gần nhất với HTTP 404.
            </p>
            <Link
              href="/demos/errors/boom"
              className="text-primary inline-flex items-center gap-1 text-sm underline-offset-4 hover:underline"
            >
              <AlertTriangle className="size-4" aria-hidden /> Mở
              /demos/errors/boom
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-base">
              3. loading.tsx (Suspense)
            </CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground space-y-3 text-sm">
            <p>
              Trang /demos/errors/slow ngủ 2 giây — loading.tsx hiện ngay lập
              tức như một Suspense fallback của segment.
            </p>
            <Link
              href="/demos/errors/slow"
              className="text-primary text-sm underline-offset-4 hover:underline"
            >
              Mở /demos/errors/slow
            </Link>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-base">
            Thứ tự bắt lỗi
          </CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground text-sm">
          Lỗi throw trong page → error.tsx cùng segment → segment cha → ... →
          root error.tsx. Lỗi ở root layout thì chỉ global-error.tsx bắt được.
          notFound() không phải lỗi: nó render not-found.tsx với status 404,
          dùng cho &quot;không tìm thấy data&quot; — không dùng throw Error cho
          case này.
        </CardContent>
      </Card>
    </div>
  );
}
