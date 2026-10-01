'use server';

import { headers } from 'next/headers';
import { z } from 'zod';
import { auth } from '@/server/auth/auth';
import { requireAdmin } from '@/server/auth/session';

/**
 * Admin-only server actions, invoked as plain <form action={...}> (same shape
 * as deletePostAction). Two guard layers:
 * 1. requireAdmin() — session + role check with redirects (actions are
 *    independently reachable endpoints, never trust the page).
 * 2. auth.api — Better Auth re-validates the caller's role server-side.
 *
 * No cache tags to revalidate here: the admin page reads UNCACHED (it sits in
 * the `instant = false` dashboard subtree), so the next request sees the change.
 */

const targetUserSchema = z.object({
  userId: z.uuid('userId phải là UUID'),
  role: z.enum(['admin', 'user']),
});

function parseTarget(formData: FormData) {
  return targetUserSchema.safeParse({
    userId: formData.get('userId'),
    role: formData.get('role'),
  });
}

export async function setRoleAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const parsed = parseTarget(formData);
  if (!parsed.success) return;

  await auth.api.setRole({
    body: { userId: parsed.data.userId, role: parsed.data.role },
    headers: await headers(),
  });
}

export async function banUserAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const userId = z.uuid().safeParse(formData.get('userId'));
  if (!userId.success) return;

  await auth.api.banUser({
    body: { userId: userId.data, banReason: `Bị cấm bởi ${admin.email}` },
    headers: await headers(),
  });
}

export async function unbanUserAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const userId = z.uuid().safeParse(formData.get('userId'));
  if (!userId.success) return;

  await auth.api.unbanUser({
    body: { userId: userId.data },
    headers: await headers(),
  });
}
