import { Badge } from '@/components/ui/badge';
import type { PostStatus } from '../types/post.types';

const VARIANT: Record<PostStatus, 'default' | 'secondary' | 'outline'> = {
  published: 'default',
  draft: 'secondary',
  archived: 'outline',
};

const LABEL: Record<PostStatus, string> = {
  published: 'Đã xuất bản',
  draft: 'Bản nháp',
  archived: 'Lưu trữ',
};

export function PostStatusBadge({ status }: { status: PostStatus }) {
  return <Badge variant={VARIANT[status]}>{LABEL[status]}</Badge>;
}
