import type { Metadata } from 'next';
import { PageHeader } from '@/components/common/page-header';
import { createPostAction } from '@/features/posts/actions/posts.actions';
import { PostForm } from '@/features/posts/components/post-form';
import { tagsService } from '@/features/tags/tags.service';

export const metadata: Metadata = { title: 'Bài mới' };

export default async function NewPostPage() {
  const tags = await tagsService.listWithUsage();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tạo bài viết"
        description="RHF + zod: một schema validate ở cả client (resolver) và server (action). Tags + post insert trong 1 transaction."
      />
      <PostForm mode="create" action={createPostAction} tags={tags} />
    </div>
  );
}
