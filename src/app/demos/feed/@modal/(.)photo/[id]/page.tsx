import { FEED_PHOTOS, getFeedPhoto } from '../../../photos';
import { InterceptedPhotoModalBody } from './modal-body';

/**
 * INTERCEPTED route (dot-notation: (.) matches the same segment level).
 * Soft navigation từ /demos/feed bị chặn vào đây — modal render TRÊN feed,
 * URL vẫn là /demos/feed/photo/[id]. Hard navigation (refresh, link trực
 * tiếp) bỏ qua interception → trang photo/[id] thật.
 *
 * Server page chỉ để satisfy generateStaticParams (cacheComponents: params
 * phải static hoặc nằm sau Suspense); body tương tác nằm ở modal-body.tsx.
 */
export function generateStaticParams() {
  return FEED_PHOTOS.map((photo) => ({ id: photo.id }));
}

export default async function InterceptedPhotoModal({
  params,
}: PageProps<'/demos/feed/photo/[id]'>) {
  const { id } = await params;
  const photo = getFeedPhoto(id);
  if (!photo) return null;
  return <InterceptedPhotoModalBody photo={photo} />;
}
