'use client';

import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { Heart, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { apiFetch, ApiClientError } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';

type FeedPost = { id: string; title: string; slug: string; viewCount: number };
type CursorPage = {
  items: FeedPost[];
  hasMore: boolean;
  nextCursor: string | null;
};
type InfiniteShape = { pages: CursorPage[]; pageParams: unknown[] };
type LikeResult = { liked: boolean; count: number };

const FEED_KEY = queryKeys.posts.infinite({ limit: 5 });

function fetchFeed(cursor: string) {
  return apiFetch<CursorPage>(
    `/api/v1/posts?limit=5${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`,
  );
}

/**
 * useMutation with full optimistic lifecycle on POST /api/v1/posts/[slug]/likes:
 * 1. onMutate — cancel in-flight refetches, snapshot + patch the cache (the UI
 *    flips INSTANTLY), return the snapshot as context.
 * 2. onError — restore the snapshot (rollback), toast the reason (401 → hint).
 * 3. onSettled — invalidate; server truth overwrites whatever we guessed.
 *
 * Chưa đăng nhập? Bấm like → 401 envelope → rollback + toast hướng dẫn —
 * đúng đường đi production: UI không bao giờ success "giả".
 */
export default function OptimisticDemoPage() {
  const queryClient = useQueryClient();
  const [flash, setFlash] = useState<string | null>(null);

  const feedQuery = useInfiniteQuery({
    queryKey: FEED_KEY,
    queryFn: ({ pageParam }) => fetchFeed(pageParam),
    initialPageParam: '',
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    maxPages: 1,
    placeholderData: keepPreviousData,
  });

  const likeMutation = useMutation({
    mutationFn: ({ slug }: { slug: string }) =>
      apiFetch<LikeResult>(`/api/v1/posts/${slug}/likes`, { method: 'POST' }),

    onMutate: async ({ slug }) => {
      setFlash(`onMutate: patch cache cho ${slug}…`);
      await queryClient.cancelQueries({ queryKey: queryKeys.posts.infinite() });
      const previous = queryClient.getQueryData<InfiniteShape>(FEED_KEY);
      // Optimistic patch: bump the visible number in place (demo reads
      // viewCount so the change is obvious without extra UI state).
      queryClient.setQueryData<InfiniteShape>(FEED_KEY, (old) =>
        old
          ? {
              ...old,
              pages: old.pages.map((page) => ({
                ...page,
                items: page.items.map((item) =>
                  item.slug === slug
                    ? { ...item, viewCount: item.viewCount + 1 }
                    : item,
                ),
              })),
            }
          : old,
      );
      return { previous };
    },

    onError: (error, _vars, context) => {
      queryClient.setQueryData(FEED_KEY, context?.previous);
      const message =
        error instanceof ApiClientError && error.isUnauthorized
          ? 'Cần đăng nhập — đã rollback về snapshot.'
          : `Lỗi: ${(error as Error).message} — đã rollback.`;
      setFlash(`onError: ${message}`);
      toast.error(message);
    },

    onSuccess: (result, { slug }) => {
      setFlash(`onSuccess: server xác nhận ${slug} → liked=${result.liked}`);
      toast.success(
        result.liked ? 'Đã thích (server xác nhận)' : 'Đã bỏ thích',
      );
    },

    onSettled: () => {
      // Always resync — server truth wins over the optimistic guess.
      void queryClient.invalidateQueries({ queryKey: queryKeys.posts.all });
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="useMutation + optimistic + rollback"
        description="Patch cache ngay khi bấm (UI instant), onError trả lại snapshot, onSettled invalidate lấy truth từ server. Thử bấm khi CHƯA đăng nhập để xem rollback."
      />

      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline" className="max-w-full">
          <span className="truncate font-mono text-xs">
            {flash ?? 'bấm một bài để like…'}
          </span>
        </Badge>
        <Button
          size="sm"
          variant="ghost"
          onClick={() =>
            void queryClient.invalidateQueries({
              queryKey: queryKeys.posts.all,
            })
          }
        >
          <RefreshCw className="size-3.5" aria-hidden /> refetch
        </Button>
      </div>

      {feedQuery.isLoading ? (
        <p className="text-muted-foreground text-sm">Đang tải feed…</p>
      ) : (
        <div className="flex flex-col gap-3">
          {feedQuery.data?.pages[0]?.items.map((post) => (
            <Card key={post.id}>
              <CardContent className="flex items-center justify-between gap-4">
                <Link
                  href={`/blog/${post.slug}`}
                  className="font-medium underline-offset-4 hover:underline"
                >
                  {post.title}
                </Link>
                <div className="flex items-center gap-3">
                  <span className="text-muted-foreground text-xs tabular-nums">
                    {post.viewCount}
                  </span>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Thích ${post.title}`}
                    disabled={likeMutation.isPending}
                    onClick={() => likeMutation.mutate({ slug: post.slug })}
                  >
                    <Heart className="text-destructive size-4" aria-hidden />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
