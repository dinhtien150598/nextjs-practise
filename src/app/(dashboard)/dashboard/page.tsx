import type { Metadata } from 'next';
import { PageHeader } from '@/components/common/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { postsService } from '@/features/posts/posts.service';

export const metadata: Metadata = { title: 'Dashboard' };

/**
 * Live reads are OK here without Suspense: the (dashboard) layout declares
 * `instant = false`, opting this subtree out of instant-prerender validation.
 * (dashboard) = live data; (marketing)/blog = cached + Suspense holes.
 */
export default async function DashboardPage() {
  const { total } = await postsService.listPublished({
    limit: 1,
    offset: 0,
    status: 'published',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Shell của khu vực protected. P5 sẽ chặn route này bằng session check trong layout + proxy.ts."
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-muted-foreground text-sm font-medium">
              Bài đã xuất bản
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-3xl font-bold">{total}</p>
          </CardContent>
        </Card>
        <Card className="opacity-60">
          <CardHeader>
            <CardTitle className="text-muted-foreground text-sm font-medium">
              Lượt like (P6)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-3xl font-bold">—</p>
          </CardContent>
        </Card>
        <Card className="opacity-60">
          <CardHeader>
            <CardTitle className="text-muted-foreground text-sm font-medium">
              Bình luận mới (P6)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-3xl font-bold">—</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
