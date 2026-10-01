import { MessageSquare } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { commentsService } from '@/features/comments/comments.service';
import { formatDate } from '@/lib/utils';

/**
 * Async Server Component rendered inside <Suspense> — the dynamic hole of the
 * post page. The 1.5s sleep is ARTIFICIAL: it makes streaming visible in dev.
 */
export async function CommentsSection({ postId }: { postId: string }) {
  // cacheComponents gotcha: Date.now() is nondeterministic → build error while
  // prerendering. performance.now() is the sanctioned way to measure elapsed time.
  // react/purity waived: async server component measuring its own stream
  // latency (telemetry, not UI state) — Next itself sanctions performance.now() here.
  // eslint-disable-next-line react-hooks/purity
  const startedAt = performance.now();
  await new Promise((resolve) => setTimeout(resolve, 1500));
  const comments = await commentsService.listForPost(postId);
  // eslint-disable-next-line react-hooks/purity
  const elapsedSeconds = ((performance.now() - startedAt) / 1000).toFixed(1);

  return (
    <Card className="mt-8">
      <CardHeader>
        <CardTitle className="font-heading flex items-center gap-2 text-base">
          <MessageSquare className="size-4" aria-hidden /> Bình luận (
          {comments.length})
        </CardTitle>
        <p className="text-muted-foreground font-mono text-xs">
          streamed sau {elapsedSeconds}s — uncached, mỗi request query lại
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {comments.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            Chưa có bình luận nào.
          </p>
        ) : (
          comments.map((comment) => (
            <div
              key={comment.id}
              className={
                comment.parentId
                  ? 'border-muted ml-8 border-l-2 pl-4'
                  : 'space-y-1'
              }
            >
              <div className="flex items-center gap-2 text-sm">
                <Avatar className="size-6">
                  <AvatarFallback className="text-xs">
                    {comment.author.name?.charAt(0).toUpperCase() ?? '?'}
                  </AvatarFallback>
                </Avatar>
                <span className="font-medium">
                  {comment.author.name ?? 'Unknown'}
                </span>
                <span className="text-muted-foreground text-xs">
                  {formatDate(comment.createdAt)}
                </span>
                {comment.parentId ? (
                  <span className="text-muted-foreground text-[11px] italic">
                    ↩ reply
                  </span>
                ) : null}
              </div>
              <p className="text-sm">{comment.body}</p>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
