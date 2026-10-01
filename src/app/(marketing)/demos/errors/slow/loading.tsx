import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export default function SlowLoading() {
  return (
    <Card className="mx-auto mt-12 max-w-lg">
      <CardHeader>
        <Skeleton className="h-6 w-2/3" />
      </CardHeader>
      <CardContent className="space-y-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <p className="text-muted-foreground font-mono text-xs">
          loading.tsx của /demos/errors/slow — hiện ngay trong lúc page await…
        </p>
      </CardContent>
    </Card>
  );
}
