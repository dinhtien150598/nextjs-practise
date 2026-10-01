import 'server-only';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { auth } from './auth';
import type { AuthSession } from './auth';

/**
 * Better Auth's inferred type marks plugin fields optional (`role?: string |
 * null`) even though the DB column is NOT NULL with a default. Normalize ONCE
 * here so the rest of the app sees `role: string`.
 */
export type SessionUser = Omit<AuthSession['user'], 'role'> & { role: string };

function normalizeUser(user: AuthSession['user']): SessionUser {
  return { ...user, role: user.role ?? 'user' };
}

/**
 * Resolve the current session from request cookies. Returns null when signed
 * out — the non-throwing variant for optional-auth pages.
 */
export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user ? normalizeUser(session.user) : null;
}

/**
 * Adapter for service/viewer params that take `undefined` for anonymous.
 */
export function toViewer(user: SessionUser | null):
  | {
      id: string;
      role: string;
    }
  | undefined {
  return user ? { id: user.id, role: user.role } : undefined;
}

/**
 * Page-level guard: redirect to /sign-in when signed out, carrying the
 * attempted path so sign-in can bounce back. `redirect()` throws a special
 * error Next.js turns into a 307 — it must stay OUTSIDE try/catch.
 */
export async function requireUser(returnTo?: string): Promise<SessionUser> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    const target = returnTo
      ? `/sign-in?redirect=${encodeURIComponent(returnTo)}`
      : '/sign-in';
    redirect(target);
  }
  return normalizeUser(session.user);
}

/** Admin-only variant: signed-out → /sign-in, signed-in non-admin → /dashboard. */
export async function requireAdmin(returnTo?: string): Promise<SessionUser> {
  const user = await requireUser(returnTo);
  if (user.role !== 'admin') {
    redirect('/dashboard?error=forbidden');
  }
  return user;
}
