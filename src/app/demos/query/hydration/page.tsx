import {
  HydrationBoundary,
  QueryClient,
  dehydrate,
} from '@tanstack/react-query';
import { Suspense } from 'react';
import { PageHeader } from '@/components/common/page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { postsService } from '@/features/posts/posts.service';
import { HydratedList, hydratedListKey } from './hydrated-list';

/**
 * RSC prefetch + HydrationBoundary — the "no client waterfall" pattern:
 * 1. The server component creates a QueryClient and prefetches page 1
 *    straight from the SERVICE (no HTTP hop to ourselves — the alternative,
 *    fetch('localhost:3000/api/...'), can't run during prerender).
 * 2. dehydrate() embeds the cache into the streamed RSC payload.
 * 3. The client island calls useQuery with the SAME key — its first render
 *    already has data (no skeleton, no second round-trip); TanStack then
 *    refetches against /api/v1/posts because the snapshot is minutes old
 *    (staleTime) — server truth after paint.
 *
 * Cache Components: the prefetch is an UNCACHED database read → it must live
 * inside a Suspense boundary (the streaming shell renders instantly; this
 * hole carries the hydrated payload).
 */
export default function HydrationDemoPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="RSC prefetch + HydrationBoundary"
        description="Server prefetch page 1 → dehydrate → client useQuery cùng key thấy data NGAY trong lần render đầu (không skeleton, không waterfall), rồi background-refetch lấy data mới."
      />
      <Suspense fallback={<HydrationFallback />}>
        <PrefetchedList />
      </Suspense>
    </div>
  );
}

async function PrefetchedList() {
  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: hydratedListKey,
    queryFn: async () => {
      const { items } = await postsService.listPublishedCursor({ limit: 5 });
      // Serialize to the exact shape an HTTP refetch returns (ISO strings,
      // not Date) so hydrated and refetched data are interchangeable.
      return items.map((post) => ({
        id: post.id,
        title: post.title,
        slug: post.slug,
        viewCount: post.viewCount,
        publishedAt: post.publishedAt?.toISOString() ?? null,
      }));
    },
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <HydratedList />
    </HydrationBoundary>
  );
}

function HydrationFallback() {
  return (
    <div className="flex flex-col gap-3">
      <Skeleton className="h-16 w-full rounded-lg" />
      <Skeleton className="h-16 w-full rounded-lg" />
      <Skeleton className="h-16 w-full rounded-lg" />
      <p className="text-muted-foreground font-mono text-xs">
        hydration payload stream ở đây…
      </p>
    </div>
  );
}
