import { describe, expect, it, vi } from 'vitest';

/** addCommentAction: session guard + zod + refresh flow. */
const m = vi.hoisted(() => ({
  requireUser: vi.fn(),
  add: vi.fn(),
  refresh: vi.fn(),
}));

vi.mock('@/server/auth/session', () => ({ requireUser: m.requireUser }));
vi.mock('../comment.repository', () => ({ commentRepository: { add: m.add } }));
vi.mock('next/cache', () => ({ refresh: m.refresh }));

import { addCommentAction } from './comments.actions';

const SESSION = { id: 'user_reader_01', role: 'user' };

function formData(body: string) {
  const fd = new FormData();
  fd.set('postId', '123e4567-e89b-42d3-a456-426614174000');
  fd.set('body', body);
  return fd;
}

describe('addCommentAction', () => {
  it('thành công → repo.add(user.id) + refresh + state success', async () => {
    m.requireUser.mockResolvedValue(SESSION);
    m.add.mockResolvedValue({ id: 'c1' });

    const state = await addCommentAction(
      { status: 'idle' },
      formData('Hay lắm'),
    );

    expect(m.add).toHaveBeenCalledWith(
      '123e4567-e89b-42d3-a456-426614174000',
      'user_reader_01',
      'Hay lắm',
    );
    expect(m.refresh).toHaveBeenCalled();
    expect(state.status).toBe('success');
  });

  it('body quá ngắn → fieldErrors, KHÔNG đụng repo', async () => {
    m.requireUser.mockResolvedValue(SESSION);

    const state = await addCommentAction({ status: 'idle' }, formData('hi'));

    expect(state.status).toBe('error');
    expect(state.fieldErrors?.body?.[0]).toContain('3 ký tự');
    expect(m.add).not.toHaveBeenCalled();
    expect(m.refresh).not.toHaveBeenCalled();
  });
});
