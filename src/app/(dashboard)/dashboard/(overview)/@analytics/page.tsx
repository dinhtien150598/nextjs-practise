import { BarChart3 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

/**
 * Slot page — same contract as page.tsx but fills ONLY the @analytics outlet.
 * The artificial 1.2s delay makes the independent streaming visible.
 */
export default async function AnalyticsSlot() {
  await new Promise((resolve) => setTimeout(resolve, 1200));

  const bars = [42, 68, 35, 90, 54, 77, 61];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm font-medium">
          <BarChart3 className="size-4" aria-hidden /> Lượt xem 7 ngày
          <span className="text-muted-foreground font-mono text-[10px]">
            (@analytics, 1.2s)
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex h-32 items-end gap-2">
          {bars.map((height, i) => (
            <div
              key={i}
              className="bg-primary/80 w-full rounded-t"
              style={{ height: `${height}%` }}
              aria-hidden
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
