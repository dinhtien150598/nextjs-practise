import type { Metadata } from 'next';
import { Newspaper } from 'lucide-react';
import { EmptyState } from '@/components/common/empty-state';
import { PageHeader } from '@/components/common/page-header';
import { PostCard } from '@/features/posts/components/post-card';
import { getCachedPublishedPosts } from '@/server/cache/cached-queries';

export const metadata: Metadata = {
  title: 'Blog — caching showcase',
  description:
    'Danh sách bài viết render từ "use cache" + ISR: chứng minh 4 tầng cache của Next.js.',
};

export default async function BlogPage() {
  const { items, total, cachedAt } = await getCachedPublishedPosts({
    limit: 10,
    offset: 0,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Blog"
        description="Trang này là data tĩnh: query chạy qua use cache (revalidate 60s). Sửa dữ liệu trong DB — trang cũ sẽ hiện tới khi cache hết hạn hoặc bị revalidate on-demand."
      />

      {/* Cache proof: this number only changes when the cache entry is refilled. */}
      <p className="text-muted-foreground font-mono text-xs">
        cache entry filled at: {new Date(cachedAt).toLocaleTimeString('vi-VN')}{' '}
        · revalidate: 60s
      </p>

      {items.length === 0 ? (
        <EmptyState
          icon={Newspaper}
          title="Chưa có bài viết nào"
          description="Chạy `pnpm db:seed` để có dữ liệu demo."
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {items.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
          <p className="text-muted-foreground text-sm">
            {total} bài đã xuất bản. Pagination demo qua cursor xuất hiện ở API
            layer (P8).
          </p>
        </>
      )}
    </div>
  );
}
