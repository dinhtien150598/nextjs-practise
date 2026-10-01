import { describe, expect, it, vi } from 'vitest';

/**
 * Admin actions: 2 tầng guard (requireAdmin → auth.api). Mock auth module —
 * Better Auth tự re-validate role phía nó, ở đây test route of OUR guards.
 */
const m = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
  setRole: vi.fn(),
  banUser: vi.fn(),
  unbanUser: vi.fn(),
}));

vi.mock('@/server/auth/session', () => ({ requireAdmin: m.requireAdmin }));
vi.mock('next/headers', () => ({
  headers: vi.fn(async () => new Headers({ cookie: 'session=test' })),
}));
vi.mock('@/server/auth/auth', () => ({
  auth: {
    api: { setRole: m.setRole, banUser: m.banUser, unbanUser: m.unbanUser },
  },
}));

import { banUserAction, setRoleAction, unbanUserAction } from './admin.actions';

const ADMIN = { id: 'user_admin_01', role: 'admin', email: 'admin@next.local' };

function fd(entries: Record<string, string>) {
  const form = new FormData();
  for (const [k, v] of Object.entries(entries)) form.set(k, v);
  return form;
}

describe('admin actions — guard trước, auth.api sau', () => {
  it('setRoleAction: guard chặn → auth.api không bị gọi', async () => {
    m.requireAdmin.mockImplementation(() => {
      throw new Error('NEXT_REDIRECT:/dashboard?error=forbidden');
    });

    await expect(
      setRoleAction(
        fd({ userId: '123e4567-e89b-42d3-a456-426614174000', role: 'admin' }),
      ),
    ).rejects.toThrow('NEXT_REDIRECT');
    expect(m.setRole).not.toHaveBeenCalled();
  });

  it('setRoleAction: hợp lệ → auth.api.setRole với caller headers', async () => {
    m.requireAdmin.mockResolvedValue(ADMIN);

    await setRoleAction(
      fd({ userId: '123e4567-e89b-42d3-a456-426614174000', role: 'admin' }),
    );

    expect(m.setRole).toHaveBeenCalledWith({
      body: { userId: '123e4567-e89b-42d3-a456-426614174000', role: 'admin' },
      headers: expect.any(Headers),
    });
  });

  it('banUserAction: gắn lý do từ admin.email', async () => {
    m.requireAdmin.mockResolvedValue(ADMIN);

    await banUserAction(fd({ userId: '123e4567-e89b-42d3-a456-426614174000' }));

    expect(m.banUser).toHaveBeenCalledWith({
      body: {
        userId: '123e4567-e89b-42d3-a456-426614174000',
        banReason: 'Bị cấm bởi admin@next.local',
      },
      headers: expect.any(Headers),
    });
  });

  it('unbanUserAction: hợp lệ', async () => {
    m.requireAdmin.mockResolvedValue(ADMIN);

    await unbanUserAction(
      fd({ userId: '123e4567-e89b-42d3-a456-426614174000' }),
    );

    expect(m.unbanUser).toHaveBeenCalledWith({
      body: { userId: '123e4567-e89b-42d3-a456-426614174000' },
      headers: expect.any(Headers),
    });
  });
});
