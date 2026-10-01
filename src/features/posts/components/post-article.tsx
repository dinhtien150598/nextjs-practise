import { CalendarDays, Eye, User } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';
import { PostStatusBadge } from './post-status-badge';
import type { PostDetail } from '../types/post.types';

/**
 * Shared article renderer for the public blog page (cached published path)
 * and the draft preview (authorized path) — one body, two data sources.
 */
export function PostArticle({ post }: { post: PostDetail }) {
  return (
    <>
      <header className="space-y-3">
        <div className="flex items-center gap-3">
          <PostStatusBadge status={post.status} />
          <span className="text-muted-foreground inline-flex items-center gap-1 text-xs">
            <Eye className="size-3.5" aria-hidden /> {post.viewCount} lượt xem
          </span>
        </div>
        <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
          {post.title}
        </h1>
        <div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <span className="inline-flex items-center gap-1">
            <User className="size-4" aria-hidden />{' '}
            {post.author?.name ?? 'Unknown'}
          </span>
          {post.publishedAt ? (
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="size-4" aria-hidden />{' '}
              {formatDate(post.publishedAt)}
            </span>
          ) : null}
          <span className="flex flex-wrap gap-1">
            {post.tags.map((tag) => (
              <Badge key={tag.id} variant="outline" className="text-[11px]">
                {tag.name}
              </Badge>
            ))}
          </span>
        </div>
      </header>

      <div className="space-y-4 leading-relaxed">
        {post.content.split('\n\n').map((block, i) =>
          block.startsWith('## ') ? (
            <h2 key={i} className="font-heading pt-2 text-xl font-semibold">
              {block.slice(3)}
            </h2>
          ) : (
            <p key={i}>{block}</p>
          ),
        )}
      </div>
    </>
  );
}
