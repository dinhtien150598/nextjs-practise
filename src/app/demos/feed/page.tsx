import { ViewTransition } from 'react';
import Link from 'next/link';
import { PageHeader } from '@/components/common/page-header';
import { FEED_PHOTOS } from './photos';

/**
 * Photo feed — mỗi thumbnail bọc trong <ViewTransition name="photo-N">.
 * Link click (soft nav) bị @modal/(.)photo/[id] chặn → modal trên chính feed
 * này, và thumbnail morph thành ảnh lớn (cùng name ở 2 phía). Refresh/Direct
 * URL (hard nav) → trang photo/[id] thật.
 */
export default function FeedPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Intercepting + Parallel routes feed"
        description="Bấm một ảnh (soft-nav) → modal intercept + morph transition. Refresh tại URL ảnh (hard-nav) → trang thật. Đây là pattern Instagram-style của App Router."
      />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {FEED_PHOTOS.map((photo) => (
          <Link
            key={photo.id}
            href={`/demos/feed/photo/${photo.id}`}
            className="group"
          >
            <ViewTransition name={`photo-${photo.id}`} default="none">
              <div
                className={`bg-gradient-to-br ${photo.gradient} aspect-[4/3] rounded-lg shadow-sm transition-transform group-hover:scale-[1.02]`}
              />
            </ViewTransition>
            <p className="mt-2 text-sm font-medium">{photo.title}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
