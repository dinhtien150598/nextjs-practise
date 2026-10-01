import Link from 'next/link';
import { PageHeader } from '@/components/common/page-header';
import { Card, CardContent } from '@/components/ui/card';

const DEMOS = [
  {
    href: '/demos/query/infinite',
    title: 'useInfiniteQuery',
    description: 'Cursor pagination + IntersectionObserver + maxPages.',
  },
  {
    href: '/demos/query/optimistic',
    title: 'useMutation optimistic',
    description: 'onMutate patch → onError rollback → onSettled invalidate.',
  },
  {
    href: '/demos/query/hydration',
    title: 'HydrationBoundary',
    description: 'RSC prefetch + dehydrate — data có sẵn ở lần render đầu.',
  },
] as const;

export const metadata = { title: 'TanStack Query demos' };

export default function QueryDemosPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="TanStack Query demos"
        description="Lớp client-data: khi nào dùng Query thay vì RSC cache — dữ liệu theo người dùng, real-time-ish, tương tác ghi liên tục."
      />
      <div className="grid gap-4 sm:grid-cols-3">
        {DEMOS.map((demo) => (
          <Link key={demo.href} href={demo.href} className="group">
            <Card className="h-full">
              <CardContent className="flex h-full flex-col gap-1">
                <p className="font-medium group-hover:underline">
                  {demo.title}
                </p>
                <p className="text-muted-foreground text-sm">
                  {demo.description}
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
