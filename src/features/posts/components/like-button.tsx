'use client';

import { Heart } from 'lucide-react';
import { useOptimistic, useState, useTransition } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { toggleLikeAction } from '../actions/posts.actions';

type LikeState = { liked: boolean; count: number };

/**
 * useOptimistic demo: the UI flips INSTANTLY inside the transition while the
 * server action runs. If the action throws, the optimistic value automatically
 * rolls back when the transition ends — then we toast the error.
 */
export function LikeButton({
  postId,
  initialLiked,
  initialCount,
}: {
  postId: string;
  initialLiked: boolean;
  initialCount: number;
}) {
  const [confirmed, setConfirmed] = useState<LikeState>({
    liked: initialLiked,
    count: initialCount,
  });
  const [optimistic, applyOptimistic] = useOptimistic(
    confirmed,
    (current: LikeState): LikeState => ({
      liked: !current.liked,
      count: current.count + (current.liked ? -1 : 1),
    }),
  );
  const [isPending, startTransition] = useTransition();

  const toggle = () => {
    startTransition(async () => {
      applyOptimistic(undefined);
      try {
        const result = await toggleLikeAction(postId);
        setConfirmed(result);
      } catch {
        toast.error('Không like được — thử lại nhé');
      }
    });
  };

  return (
    <Button
      variant={optimistic.liked ? 'destructive' : 'outline'}
      size="sm"
      onClick={toggle}
      aria-pressed={optimistic.liked}
    >
      <Heart
        className={optimistic.liked ? 'fill-current' : undefined}
        data-icon="inline-start"
      />
      {optimistic.count} likes
      {isPending ? <span className="sr-only">(đang gửi…)</span> : null}
    </Button>
  );
}
