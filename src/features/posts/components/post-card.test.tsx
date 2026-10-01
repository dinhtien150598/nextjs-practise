import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { buildPostListItem } from '@/tests/factories/post.factory';
import { PostCard } from './post-card';

/**
 * Component test (RTL) — PostCard là presentational thuần: render từ DTO,
 * assert nội dung hiển thị + link. Link của next/link cần app context? Không:
 * trong unit test nó render <a> với href thường — đủ cho assertion.
 */
describe('<PostCard />', () => {
  it('hiển thị tiêu đề, excerpt, tác giả và link đúng slug', () => {
    const post = buildPostListItem({
      title: 'Server Components là gì',
      slug: 'server-components-la-gi',
      excerpt: 'Giải thích RSC',
      author: { id: 'u1', name: 'Admin Demo', image: null },
    });

    render(<PostCard post={post} />);

    const link = screen.getByRole('link', { name: 'Server Components là gì' });
    expect(link).toHaveAttribute('href', '/blog/server-components-la-gi');
    expect(screen.getByText('Giải thích RSC')).toBeInTheDocument();
    expect(screen.getByText('Admin Demo')).toBeInTheDocument();
    expect(screen.getByText('Đã xuất bản')).toBeInTheDocument();
  });

  it('draft ẩn publishedAt nhưng vẫn hiện badge Bản nháp', () => {
    const post = buildPostListItem({
      status: 'draft',
      publishedAt: null,
      tags: [{ id: 't1', name: 'Auth', slug: 'auth' }],
    });

    render(<PostCard post={post} />);

    expect(screen.getByText('Bản nháp')).toBeInTheDocument();
    expect(screen.queryByText(/01\/01\/2026/)).not.toBeInTheDocument();
    expect(screen.getByText('Auth')).toBeInTheDocument();
  });
});
