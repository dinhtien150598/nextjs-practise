import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PostStatusBadge } from './post-status-badge';

describe('<PostStatusBadge />', () => {
  it.each([
    ['published', 'Đã xuất bản'],
    ['draft', 'Bản nháp'],
    ['archived', 'Lưu trữ'],
  ] as const)('map %s → label "%s"', (status, label) => {
    render(<PostStatusBadge status={status} />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });
});
