import { Skeleton } from '@/components/ui/skeleton';

/** Per-slot fallback — only THIS box shows a skeleton while analytics loads. */
export default function AnalyticsLoading() {
  return (
    <div className="bg-card space-y-3 rounded-lg border p-6">
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-32 w-full" />
      <p className="text-muted-foreground font-mono text-xs">
        @analytics stream ở đây…
      </p>
    </div>
  );
}
