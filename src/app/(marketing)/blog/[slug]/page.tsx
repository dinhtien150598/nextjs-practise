import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { CalendarDays, Eye, User } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate } from '@/lib/utils';
import { PostStatusBadge } from '@/features/posts/components/post-status-badge';
import { LikeButton } from '@/features/posts/components/like-button';
import { postRepository } from '@/features/posts/post.repository';
import { CommentForm } from '@/features/comments/components/comment-form';
import {
  getCachedPostBySlug,
  getCachedPublishedPosts,
} from '@/server/cache/cached-queries';
import { CommentsSection } from './comments/section';

/**
 * Next 16: params/searchParams are Promises — always await them.
 * PageProps<'/blog/[slug]'> comes from `next typegen` (validated at build).
 */
export async function generateMetadata({
  params,
}: PageProps<'/blog/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const post = await getCachedPostBySlug(slug);
  if (!post) return { title: 'Không tìm thấy bài viết' };
  return { title: post.title, description: post.excerpt ?? undefined };
}

export async function generateStaticParams() {
  // Prerender the known slugs at build time (only published ones — the cached
  // query itself filters). Runtime slugs still render on demand and get cached.
  const { items } = await getCachedPublishedPosts({ limit: 50, offset: 0 });
  return items.map((post) => ({ slug: post.slug }));
}

export default async function BlogPostPage({
  params,
}: PageProps<'/blog/[slug]'>) {
  const { slug } = await params;
  const post = await getCachedPostBySlug(slug);

  if (!post) {
    // Renders the nearest not-found.tsx with a 404 status.
    notFound();
  }

  // Thin per-view reads straight from the repository (like state is
  // presentation data, not a cached read model). P5: real user id from session.
  const [likeCount, hasLiked] = await Promise.all([
    postRepository.countLikes(post.id),
    postRepository.hasLiked(post.id, 'user_reader_01'),
  ]);

  return (
    <article className="mx-auto max-w-3xl space-y-6">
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

      <div className="flex items-center gap-2">
        <LikeButton
          postId={post.id}
          initialLiked={hasLiked}
          initialCount={likeCount}
        />
      </div>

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

      {/*
        Dynamic hole: comments are UNCACHED (fresh every request) and stream
        into this Suspense boundary while the cached shell renders instantly.
        With cacheComponents, an uncached read OUTSIDE Suspense = build error.
      */}
      <Suspense fallback={<CommentsFallback />}>
        <CommentsSection postId={post.id} />
      </Suspense>

      <Card className="p-4">
        <CommentForm postId={post.id} />
      </Card>

      <p className="border-t pt-4">
        <Link
          href="/blog"
          className="text-primary text-sm underline-offset-4 hover:underline"
        >
          ← Tất cả bài viết
        </Link>
      </p>
    </article>
  );
}

function CommentsFallback() {
  return (
    <Card className="mt-8">
      <CardContent className="space-y-3 pt-6">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
        <p className="text-muted-foreground font-mono text-xs">
          comments stream ở đây (uncached, Suspense hole)…
        </p>
      </CardContent>
    </Card>
  );
}
