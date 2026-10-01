'use client';

import { ViewTransition } from 'react';
import { X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import type { FeedPhoto } from '../../../photos';

/**
 * Client part của intercepted modal: đóng bằng ESC/backdrop/nút, và
 * ViewTransition cùng name với thumbnail → morph ảnh nhỏ thành lớn.
 */
export function InterceptedPhotoModalBody({ photo }: { photo: FeedPhoto }) {
  const router = useRouter();

  // ESC = đóng modal, kỳ vọng chuẩn của một dialog.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') router.back();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [router]);

  return (
    // <dialog open> = non-modal variant: không có ESC/backdrop native nên
    // nền tối là bg của chính nó và ESC handler bên trên lo phần đóng.
    <dialog
      open
      aria-label={photo.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
    >
      <div className="bg-card w-full max-w-lg overflow-hidden rounded-xl shadow-2xl">
        <ViewTransition name={`photo-${photo.id}`} default="none">
          <div
            className={`bg-gradient-to-br ${photo.gradient} aspect-[4/3] w-full`}
          />
        </ViewTransition>
        <div className="flex items-start justify-between gap-4 p-4">
          <div>
            <h2 className="font-heading text-lg font-semibold">
              {photo.title}
            </h2>
            <p className="text-muted-foreground mt-1 text-sm">
              {photo.caption}
            </p>
            <p className="text-muted-foreground/70 mt-2 font-mono text-xs">
              modal (intercepted) · URL: /demos/feed/photo/{photo.id}
            </p>
          </div>
          <button
            type="button"
            aria-label="Đóng"
            onClick={() => router.back()}
            className="hover:bg-muted rounded-md p-2"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
      </div>
    </dialog>
  );
}
