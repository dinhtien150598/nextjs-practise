import Link from 'next/link';
import { CalendarDays, Eye, User } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { formatDate } from '@/lib/utils';
import type { PostListItem } from '../types/post.types';
import { PostStatusBadge } from './post-status-badge';

export function PostCard({ post }: { post: PostListItem }) {
  return (
    <Card className="hover:border-ring h-full gap-3 transition-colors">
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <PostStatusBadge status={post.status} />
          <span className="text-muted-foreground inline-flex items-center gap-1 text-xs">
            <Eye className="size-3.5" aria-hidden /> {post.viewCount}
          </span>
        </div>
        <CardTitle className="font-heading text-lg">
          <Link href={`/blog/${post.slug}`} className="hover:underline">
            {post.title}
          </Link>
        </CardTitle>
      </CardHeader>
      <CardContent className="text-muted-foreground flex-1 text-sm">
        {post.excerpt ?? ''}
      </CardContent>
      <CardFooter className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
        <span className="inline-flex items-center gap-1">
          <User className="size-3.5" aria-hidden />{' '}
          {post.author?.name ?? 'Unknown'}
        </span>
        {post.publishedAt ? (
          <span className="inline-flex items-center gap-1">
            <CalendarDays className="size-3.5" aria-hidden />{' '}
            {formatDate(post.publishedAt)}
          </span>
        ) : null}
        <span className="ml-auto flex flex-wrap gap-1">
          {post.tags.map((tag) => (
            <Badge key={tag.id} variant="outline" className="text-[11px]">
              {tag.name}
            </Badge>
          ))}
        </span>
      </CardFooter>
    </Card>
  );
}
