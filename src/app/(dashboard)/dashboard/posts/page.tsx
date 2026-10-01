import type { Metadata } from 'next';
import Link from 'next/link';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/common/page-header';
import { SubmitButton } from '@/components/common/submit-button';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { PostStatusBadge } from '@/features/posts/components/post-status-badge';
import { postRepository } from '@/features/posts/post.repository';
import { deletePostAction } from '@/features/posts/actions/posts.actions';
import { requireUser } from '@/server/auth/session';
import { formatDate } from '@/lib/utils';

export const metadata: Metadata = { title: 'Quản lý bài viết' };

export default async function DashboardPostsPage() {
  // Dashboard is admin-area data → NOT the cached public read; query live.
  // Layout already guards the session — pages still resolve the user for
  // role-scoped reads (admins see everything, authors see their own).
  const user = await requireUser();
  const posts = await postRepository.findAllForAuthor(user);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bài viết"
        description="CRUD qua server actions — xóa là soft delete, cache bị updateTag ngay trong action."
        actions={
          <Button render={<Link href="/dashboard/posts/new" />}>
            <Plus data-icon="inline-start" /> Bài mới
          </Button>
        }
      />

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Tiêu đề</TableHead>
            <TableHead>Trạng thái</TableHead>
            <TableHead>Tags</TableHead>
            <TableHead>Views</TableHead>
            <TableHead>Cập nhật</TableHead>
            <TableHead className="w-24" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {posts.map((post) => (
            <TableRow key={post.id}>
              <TableCell className="max-w-64">
                <Link
                  href={`/blog/${post.slug}`}
                  className="font-medium hover:underline"
                >
                  {post.title}
                </Link>
              </TableCell>
              <TableCell>
                <PostStatusBadge status={post.status} />
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  {post.tags.slice(0, 2).map((tag) => (
                    <Badge
                      key={tag.id}
                      variant="outline"
                      className="text-[11px]"
                    >
                      {tag.name}
                    </Badge>
                  ))}
                </div>
              </TableCell>
              <TableCell className="font-mono text-sm">
                {post.viewCount}
              </TableCell>
              <TableCell className="text-muted-foreground text-sm">
                {post.publishedAt ? formatDate(post.publishedAt) : '—'}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    render={<Link href={`/dashboard/posts/${post.id}/edit`} />}
                    aria-label="Sửa"
                  >
                    <Pencil className="size-3.5" />
                  </Button>
                  <form action={deletePostAction}>
                    <input type="hidden" name="id" value={post.id} />
                    <SubmitButton
                      variant="ghost"
                      size="icon-xs"
                      aria-label="Xoá"
                    >
                      <Trash2 className="text-destructive size-3.5" />
                    </SubmitButton>
                  </form>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
