import { ViewTransition } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/common/page-header';
import { Button } from '@/components/ui/button';
import { FEED_PHOTOS, getFeedPhoto } from '../../photos';

export function generateStaticParams() {
  // 6 ảnh là hằng số → prerender hết lúc build. Nhờ đó params là static
  // (cacheComponents cho phép await trực tiếp ngoài Suspense) và navigation
  // là instant — ViewTransition morph cũng mượt hơn.
  return FEED_PHOTOS.map((photo) => ({ id: photo.id }));
}

/**
 * The REAL photo page — only reachable by hard navigation (refresh on the
 * photo URL, direct link, or opening in a new tab). Same ViewTransition name
 * as the grid thumbnail so back-navigation morphs the photo home.
 */
export default async function PhotoPage({
  params,
}: PageProps<'/demos/feed/photo/[id]'>) {
  const { id } = await params;
  const photo = getFeedPhoto(id);

  if (!photo) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title={photo.title}
        description="Trang ảnh thật (hard-nav)."
      />
      <ViewTransition name={`photo-${photo.id}`} default="none">
        <div
          className={`bg-gradient-to-br ${photo.gradient} aspect-[4/3] w-full rounded-xl shadow-sm`}
        />
      </ViewTransition>
      <p className="text-muted-foreground text-sm">{photo.caption}</p>
      <Button variant="outline" render={<Link href="/demos/feed" />}>
        ← Về feed
      </Button>
    </div>
  );
}
