import { Skeleton } from '@/components/ui/skeleton';
import { getSessionUser } from '@/server/auth/session';
import { postRepository } from '../post.repository';
import { LikeButton } from './like-button';

/**
 * Session-aware like state, isolated in a Suspense hole: the blog page's
 * cached shell can't know WHO is reading, so per-viewer reads stream in here
 * (Cache Components: dynamic reads need a Suspense boundary). Anonymous
 * visitors get signed-out state; clicking Like then bounces to /sign-in via
 * toggleLikeAction's requireUser().
 */
export async function LikeSection({ postId }: { postId: string }) {
  const user = await getSessionUser();
  const [likeCount, hasLiked] = await Promise.all([
    postRepository.countLikes(postId),
    user ? postRepository.hasLiked(postId, user.id) : Promise.resolve(false),
  ]);

  return (
    <LikeButton
      postId={postId}
      initialLiked={hasLiked}
      initialCount={likeCount}
    />
  );
}

export function LikeSectionFallback() {
  return (
    <div className="flex items-center gap-2">
      <Skeleton className="h-9 w-24 rounded-md" />
      <Skeleton className="h-5 w-16" />
    </div>
  );
}
