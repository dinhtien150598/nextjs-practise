'use client';

import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { useRouter } from 'next/navigation';
import { useTransition, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { SubmitButton } from '@/components/common/submit-button';
import { type FormActionState } from '@/lib/forms';
import { slugify } from '@/lib/utils';
import type { TagWithUsage } from '@/features/tags/tags.service';
import {
  createPostSchema,
  POST_STATUSES,
  type CreatePostInput,
} from '../schemas/post.schema';

const STATUS_LABEL: Record<(typeof POST_STATUSES)[number], string> = {
  draft: 'Bản nháp',
  published: 'Đã xuất bản',
  archived: 'Lưu trữ',
};

type PostFormProps = {
  tags: TagWithUsage[];
  mode: 'create' | 'edit';
  action: (
    state: FormActionState,
    formData: FormData,
  ) => Promise<FormActionState>;
  defaultValues?: Partial<CreatePostInput> & { id?: string };
};

/**
 * RHF + zod, một schema dùng cho CẢ client (resolver) và server (action).
 * Submit flow: RHF validates → build FormData → gọi server action →
 * map fieldErrors trả về vào setError (server là nguồn chân lý cuối).
 */
export function PostForm({ tags, mode, action, defaultValues }: PostFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const form = useForm<CreatePostInput>({
    resolver: standardSchemaResolver(createPostSchema),
    defaultValues: {
      title: '',
      slug: '',
      excerpt: '',
      content: '',
      status: 'draft',
      tagIds: [],
      ...defaultValues,
    },
  });

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    watch,
    formState: { errors },
  } = form;

  // react(incompatible-library): RHF watch() returns non-memoizable values —
  // React Compiler intentionally skips memoizing this form component.
  // Accepted: RHF owns all form state here, so nothing stale can leak.
  // eslint-disable-next-line react-hooks/incompatible-library
  const title = watch('title');
  // eslint-disable-next-line react-hooks/incompatible-library
  const slug = watch('slug');
  const slugTouched = useRef(false);

  const onSubmit = (values: CreatePostInput) => {
    startTransition(async () => {
      const formData = new FormData();
      if (defaultValues?.id) formData.set('id', defaultValues.id);
      Object.entries(values).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          value.forEach((v) => formData.append(key, String(v)));
        } else if (value !== undefined) {
          formData.set(key, String(value));
        }
      });

      const state = await action({ status: 'idle' }, formData);

      if (state.status === 'error') {
        toast.error(state.message ?? 'Có lỗi xảy ra');
        Object.entries(state.fieldErrors ?? {}).forEach(([field, messages]) => {
          setError(field as keyof CreatePostInput, { message: messages[0] });
        });
        return;
      }
      toast.success(
        mode === 'create' ? 'Đã tạo bài viết' : 'Đã cập nhật bài viết',
      );
      router.push('/dashboard/posts');
    });
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="grid gap-6 lg:grid-cols-[1fr_320px]"
    >
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-base">Nội dung</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Tiêu đề</Label>
              <Input
                id="title"
                {...register('title', {
                  onChange: () => {
                    if (!slugTouched.current)
                      setValue('slug', slugify(title ?? ''));
                  },
                })}
                placeholder="Ít nhất 8 ký tự"
              />
              {errors.title ? (
                <p className="text-destructive text-xs">
                  {errors.title.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="slug">Slug</Label>
              <Input
                id="slug"
                {...register('slug', {
                  onChange: () => (slugTouched.current = true),
                })}
                placeholder="tu-dong-tu-tieu-de"
                className="font-mono"
              />
              {errors.slug ? (
                <p className="text-destructive text-xs">
                  {errors.slug.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="excerpt">Tóm tắt</Label>
              <Textarea id="excerpt" rows={2} {...register('excerpt')} />
              {errors.excerpt ? (
                <p className="text-destructive text-xs">
                  {errors.excerpt.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">Nội dung</Label>
              <Textarea
                id="content"
                rows={12}
                {...register('content')}
                placeholder="Markdown nhẹ: ## cho heading, dòng trống tách đoạn."
                className="font-mono text-sm"
              />
              {errors.content ? (
                <p className="text-destructive text-xs">
                  {errors.content.message}
                </p>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-base">Xuất bản</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="status">Trạng thái</Label>
              <Select
                value={watch('status')}
                onValueChange={(value) =>
                  setValue('status', value as CreatePostInput['status'])
                }
              >
                <SelectTrigger id="status" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {POST_STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {STATUS_LABEL[status]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Separator />

            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">Tags (tối đa 3)</legend>
              {tags.map((tag) => (
                <label key={tag.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    value={tag.id}
                    {...register('tagIds')}
                    className="accent-primary size-4"
                  />
                  {tag.name}
                </label>
              ))}
              {errors.tagIds ? (
                <p className="text-destructive text-xs">
                  {errors.tagIds.message}
                </p>
              ) : null}
            </fieldset>
          </CardContent>
        </Card>

        <div className="flex gap-2">
          <SubmitButton disabled={isPending}>
            {mode === 'create' ? 'Tạo bài viết' : 'Lưu thay đổi'}
          </SubmitButton>
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Huỷ
          </Button>
        </div>
        <p className="text-muted-foreground text-xs">
          slug hiện tại: <span className="font-mono">{slug || '—'}</span>
        </p>
      </div>
    </form>
  );
}
