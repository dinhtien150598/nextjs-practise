import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';

type DemoCardProps = {
  href: string;
  title: string;
  description: string;
  tags?: string[];
  /** Phase introduced this demo — shown as a badge, e.g. "P3" */
  phase?: string;
  className?: string;
};

export function DemoCard({
  href,
  title,
  description,
  tags,
  phase,
  className,
}: DemoCardProps) {
  return (
    <Card
      className={cn(
        'hover:border-ring h-full gap-4 transition-colors',
        className,
      )}
    >
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="font-heading text-base">{title}</CardTitle>
          {phase ? <Badge variant="secondary">{phase}</Badge> : null}
        </div>
      </CardHeader>
      <CardContent className="text-muted-foreground flex-1 text-sm">
        {description}
      </CardContent>
      <CardFooter className="flex items-center justify-between">
        <div className="flex flex-wrap gap-1">
          {tags?.map((tag) => (
            <Badge key={tag} variant="outline" className="text-xs">
              {tag}
            </Badge>
          ))}
        </div>
        <Link
          href={href}
          className="text-sm font-medium underline-offset-4 hover:underline"
          aria-label={`Mở demo ${title}`}
        >
          <span className="inline-flex items-center gap-1">
            Mở <ArrowRight className="size-3.5" />
          </span>
        </Link>
      </CardFooter>
    </Card>
  );
}
