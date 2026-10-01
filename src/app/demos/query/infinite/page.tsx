'use client';

import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { PageHeader } from '@/components/common/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { apiFetch, ApiClientError } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';

type CursorPage = {
  items: {
    id: string;
    title: string;
    slug: string;
    excerpt: string | null;
    viewCount: number;
  }[];
  hasMore: boolean;
  nextCursor: string | null;
};

/**
 * useInfiniteQuery + keyset cursor (GET /api/v1/posts).
 * - pages: [{ items, nextCursor }] — getNextPageParam reads the LAST page.
 * - maxPages: 3 caps memory for "infinite" feeds (trim oldest).
 * - Sentinel + IntersectionObserver auto-fetches when the end scrolls into
 *   view; the button underneath is the no-JS/keyboard fallback.
 */
export default function InfiniteDemoPage() {
  const query = useInfiniteQuery({
    queryKey: queryKeys.posts.infinite({ limit: 5 }),
    queryFn: ({ pageParam }) =>
      apiFetch<CursorPage>(
        `/api/v1/posts?limit=5${pageParam ? `&cursor=${encodeURIComponent(pageParam)}` : ''}`,
      ),
    initialPageParam: '',
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    maxPages: 3,
    placeholderData: keepPreviousData,
  });

  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries[0].isIntersecting &&
          query.hasNextPage &&
          !query.isFetchingNextPage
        ) {
          void query.fetchNextPage();
        }
      },
      { rootMargin: '200px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [query]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="useInfiniteQuery + cursor pagination"
        description="Keyset cursor (published_at, id) — ổn định khi có insert/delete giữa các trang, khác OFFSET. Đủ 3 trang thì trang cũ bị cắt (maxPages)."
      />

      <div className="text-muted-foreground flex flex-wrap gap-2 text-xs">
        <Badge variant="outline">status: {query.status}</Badge>
        <Badge variant="outline">fetchStatus: {query.fetchStatus}</Badge>
        <Badge variant="outline">pages: {query.data?.pages.length ?? 0}</Badge>
        {query.isFetchingNextPage ? (
          <Badge>
            <Loader2 className="size-3" aria-hidden /> đang tải trang sau…
          </Badge>
        ) : null}
      </div>

      <div className="flex flex-col gap-3">
        {query.isLoading
          ? Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-20 w-full rounded-lg" />
            ))
          : query.data?.pages.flatMap((page, pi) =>
              page.items.map((post, ii) => (
                <Card key={post.id}>
                  <CardContent className="flex items-center justify-between gap-4">
                    <div>
                      <Link
                        href={`/blog/${post.slug}`}
                        className="font-medium underline-offset-4 hover:underline"
                      >
                        {post.title}
                      </Link>
                      <p className="text-muted-foreground mt-1 line-clamp-1 text-sm">
                        {post.excerpt}
                      </p>
                    </div>
                    <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
                      #{pi * 5 + ii + 1} · {post.viewCount} views
                    </span>
                  </CardContent>
                </Card>
              )),
            )}

        {query.error ? (
          <Card>
            <CardContent className="text-destructive text-sm">
              {(query.error as ApiClientError).message}
            </CardContent>
          </Card>
        ) : null}

        <div ref={sentinelRef} className="h-px" aria-hidden />

        {query.hasNextPage ? (
          <Button
            variant="outline"
            onClick={() => void query.fetchNextPage()}
            disabled={query.isFetchingNextPage}
          >
            {query.isFetchingNextPage ? 'Đang tải…' : 'Tải thêm (fallback)'}
          </Button>
        ) : (
          <p className="text-muted-foreground text-center text-sm">
            Hết dữ liệu — hasMore=false từ server.
          </p>
        )}
      </div>
    </div>
  );
}
