import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { PostArticle } from '@/features/posts/components/post-article';
import {
  LikeSection,
  LikeSectionFallback,
} from '@/features/posts/components/like-section';
import { CommentForm } from '@/features/comments/components/comment-form';
import { postsService } from '@/features/posts/posts.service';
import {
  getCachedPostBySlug,
  getCachedPublishedPosts,
} from '@/server/cache/cached-queries';
import { getSessionUser, toViewer } from '@/server/auth/session';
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
  // Drafts intentionally get generic metadata here — the authorized preview
  // (below) is a streamed hole the metadata pipeline doesn't re-run for.
  if (!post) return { title: 'Không tìm thấy bài viết' };

  // metadataBase resolves the relative URLs. The opengraph-image.tsx file
  // convention is picked up AUTOMATICALLY — no manual images array needed.
  return {
    title: post.title,
    description: post.excerpt ?? undefined,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.excerpt ?? undefined,
      type: 'article',
      url: `/blog/${post.slug}`,
      publishedTime: post.publishedAt?.toISOString(),
      authors: post.author?.name ? [post.author.name] : undefined,
      tags: post.tags.map((tag) => tag.name),
    },
    twitter: { card: 'summary_large_image' },
  };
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
    // Cache miss ≠ always 404: the author/admin may be previewing a draft.
    // The decision needs the session (dynamic) → delegate to a Suspense hole;
    // this boundary either renders the draft or triggers notFound() inside.
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <Suspense fallback={<PostSkeleton />}>
          <DraftPreview slug={slug} />
        </Suspense>
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-3xl space-y-6">
      {/*
        JSON-LD (P9): structured data for search engines. Rendered inside the
        cached shell — static per post, invalidated with the posts tag.
        Validate: https://search.google.com/test/rich-results
      */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: post.title,
            description: post.excerpt ?? undefined,
            datePublished: post.publishedAt?.toISOString(),
            dateModified: post.updatedAt.toISOString(),
            author: {
              '@type': 'Person',
              name: post.author?.name ?? 'Unknown',
            },
            image: `/blog/${post.slug}/opengraph-image`,
            mainEntityOfPage: `/blog/${post.slug}`,
          }).replace(/</g, '\\u003c'),
        }}
      />

      {/*
        Cached shell: title/content/tags render instantly from "use cache".
        Per-viewer data (like state) and fresh comments stream in below.
      */}
      <PostArticle post={post} />

      <div className="flex items-center gap-2">
        <Suspense fallback={<LikeSectionFallback />}>
          <LikeSection postId={post.id} />
        </Suspense>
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

/**
 * Authorized draft preview: session read + UNCACHED service call (viewer
 * passed explicitly — never the cached wrapper, which is published-only).
 * Runs inside the Suspense boundary above, so the dynamic reads are legal.
 */
async function DraftPreview({ slug }: { slug: string }) {
  const user = await getSessionUser();
  const draft = await postsService.getBySlug(slug, toViewer(user));

  if (!draft) {
    notFound(); // truly unpublished for this viewer
  }

  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <p className="rounded-md bg-amber-100 px-3 py-2 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-200">
        Bản nháp — chỉ bạn (tác giả/admin) nhìn thấy trang này.
      </p>
      <PostArticle post={draft} />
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

function PostSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-5 w-24" />
      <Skeleton className="h-10 w-3/4" />
      <Skeleton className="h-4 w-48" />
      <Skeleton className="h-32 w-full" />
    </div>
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
