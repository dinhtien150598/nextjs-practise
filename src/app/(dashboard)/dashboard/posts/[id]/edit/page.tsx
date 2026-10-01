import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/common/page-header';
import { updatePostAction } from '@/features/posts/actions/posts.actions';
import { PostForm } from '@/features/posts/components/post-form';
import { postRepository } from '@/features/posts/post.repository';
import { tagsService } from '@/features/tags/tags.service';

export const metadata: Metadata = { title: 'Sửa bài viết' };

export default async function EditPostPage({
  params,
}: PageProps<'/dashboard/posts/[id]/edit'>) {
  const { id } = await params;
  const [post, tags] = await Promise.all([
    postRepository.findById(id),
    tagsService.listWithUsage(),
  ]);

  if (!post) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sửa bài viết"
        description={`Đang sửa: ${post.title}`}
      />
      <PostForm
        mode="edit"
        action={updatePostAction}
        tags={tags}
        defaultValues={{
          id: post.id,
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt ?? '',
          content: post.content,
          status: post.status,
          tagIds: post.postTags.map((pt) => pt.tag.id),
        }}
      />
    </div>
  );
}
