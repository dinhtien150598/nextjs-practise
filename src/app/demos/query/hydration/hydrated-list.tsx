'use client';

import { useQuery } from '@tanstack/react-query';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { queryKeys } from '@/lib/query-keys';

/** Shared with the server prefetch — must match EXACTLY or hydration misses. */
export const hydratedListKey = queryKeys.posts.list({ limit: 5 });

export type FeedItem = {
  id: string;
  title: string;
  slug: string;
  viewCount: number;
  publishedAt: string | null;
};

export function HydratedList() {
  const query = useQuery({
    queryKey: hydratedListKey,
    queryFn: async () => {
      const res = await fetch('/api/v1/posts?limit=5');
      const body = (await res.json()) as { ok: true; data: FeedItem[] };
      return body.data;
    },
  });

  if (query.isLoading) {
    // You should (almost) never see this with hydration — it means the
    // client cache was empty (e.g. JS ran before the RSC payload landed).
    return (
      <div className="flex flex-col gap-3">
        <Skeleton className="h-16 w-full rounded-lg" />
        <Skeleton className="h-16 w-full rounded-lg" />
        <Skeleton className="h-16 w-full rounded-lg" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <Badge variant="outline" className="w-fit">
        dataUpdatedAt:{' '}
        {new Date(query.dataUpdatedAt).toLocaleTimeString('vi-VN')}
        {query.isFetching ? ' · đang background refetch…' : ''}
      </Badge>
      {query.data?.map((post) => (
        <Card key={post.id}>
          <CardContent className="flex items-center justify-between gap-4">
            <a
              href={`/blog/${post.slug}`}
              className="font-medium underline-offset-4 hover:underline"
            >
              {post.title}
            </a>
            <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
              {post.viewCount} views
            </span>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
