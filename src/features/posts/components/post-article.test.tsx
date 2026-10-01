import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { buildPostDetail, buildTag } from '@/tests/factories/post.factory';
import { PostArticle } from './post-article';

describe('<PostArticle />', () => {
  it('render tiêu đề, tác giả, ngày và các đoạn nội dung', () => {
    const post = buildPostDetail({
      title: 'Bài viết demo',
      content: 'Đoạn mở đầu.\n\n## Phần hai\n\nĐoạn sau heading.',
      author: { id: 'u1', name: 'Tác Giả', image: null },
      tags: [buildTag({ name: 'Next.js' })],
    });

    render(<PostArticle post={post} />);

    expect(
      screen.getByRole('heading', { name: 'Bài viết demo' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Tác Giả')).toBeInTheDocument();
    // "## Phần hai" được tách thành h2, không hiện nguyên văn
    expect(
      screen.getByRole('heading', { name: 'Phần hai' }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/## Phần hai/)).not.toBeInTheDocument();
    expect(screen.getByText('Đoạn mở đầu.')).toBeInTheDocument();
    expect(screen.getByText('Next.js')).toBeInTheDocument();
  });

  it('không có publishedAt → ẩn cột ngày', () => {
    const post = buildPostDetail({ publishedAt: null });
    const { container } = render(<PostArticle post={post} />);
    expect(container.textContent).not.toContain('01/01/2026');
  });
});
