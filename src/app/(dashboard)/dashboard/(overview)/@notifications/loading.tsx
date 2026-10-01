import { Skeleton } from '@/components/ui/skeleton';

export default function NotificationsLoading() {
  return (
    <div className="bg-card space-y-3 rounded-lg border p-6">
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-6 w-full" />
      <Skeleton className="h-6 w-3/4" />
      <Skeleton className="h-6 w-5/6" />
      <p className="text-muted-foreground font-mono text-xs">
        @notifications stream ở đây…
      </p>
    </div>
  );
}
