import { Tag } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getCachedTagsWithUsage } from '@/server/cache/cached-queries';

/** Server component backed by a "use cache" query — no 'use client' anywhere. */
export async function TagsSidebar() {
  const tags = await getCachedTagsWithUsage();

  return (
    <Card className="sticky top-20 gap-3">
      <CardHeader>
        <CardTitle className="font-heading flex items-center gap-2 text-base">
          <Tag className="size-4" aria-hidden /> Tags
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <Badge key={tag.id} variant="secondary" className="gap-1">
            {tag.name}
            <span className="text-muted-foreground font-mono text-[10px]">
              {tag.postCount}
            </span>
          </Badge>
        ))}
      </CardContent>
    </Card>
  );
}
