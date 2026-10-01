import Link from 'next/link';
import { FileQuestion } from 'lucide-react';
import { Button } from '@/components/ui/button';

/** Scoped 404: only posts under /blog/* land here. */
export default function PostNotFound() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
      <FileQuestion className="text-muted-foreground size-12" aria-hidden />
      <h1 className="font-heading text-2xl font-bold">
        Không tìm thấy bài viết này
      </h1>
      <p className="text-muted-foreground text-sm">
        Slug không tồn tại, hoặc bài đã bị xoá mềm (deletedAt).
      </p>
      <Button variant="outline" render={<Link href="/blog" />}>
        ← Về danh sách blog
      </Button>
    </div>
  );
}
