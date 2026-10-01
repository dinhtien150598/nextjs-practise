import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

/** TagsSidebar: async server component — await rồi render JSX trả về. */
const cachedTags = vi.hoisted(() => vi.fn());
vi.mock('@/server/cache/cached-queries', () => ({
  getCachedTagsWithUsage: cachedTags,
}));

import { TagsSidebar } from './tags-sidebar';

describe('<TagsSidebar />', () => {
  it('render tags với count từ cached query', async () => {
    cachedTags.mockResolvedValue([
      { id: 't1', name: 'Next.js', slug: 'nextjs', postCount: 4 },
      { id: 't2', name: 'Auth', slug: 'auth', postCount: 1 },
    ]);

    const jsx = await TagsSidebar();
    render(<>{jsx}</>);

    expect(screen.getByText('Next.js')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText('Auth')).toBeInTheDocument();
  });
});
