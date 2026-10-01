import { describe, expect, it, vi } from 'vitest';

const repo = vi.hoisted(() => ({
  findWithUsage: vi.fn(),
}));

vi.mock('./tag.repository', () => ({ tagRepository: repo }));

import { tagsService } from './tags.service';

describe('tagsService.listWithUsage', () => {
  it('proxy repository (business rule sắp thêm: sort theo usage)', async () => {
    const rows = [
      { id: 't1', name: 'Next.js', slug: 'nextjs', postCount: 4 },
      { id: 't2', name: 'Auth', slug: 'auth', postCount: 1 },
    ];
    repo.findWithUsage.mockResolvedValue(rows);

    await expect(tagsService.listWithUsage()).resolves.toEqual(rows);
  });
});
