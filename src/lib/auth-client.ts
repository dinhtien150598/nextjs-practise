'use client';

import { adminClient } from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/react';
import { publicEnv } from '@/lib/env/public';

/**
 * Browser-side Better Auth client. `useSession`, `signIn`, `signUp`, and the
 * admin plugin methods (`authClient.admin.*`) all hang off this instance.
 *
 * baseURL must end with the same path the server mounts:
 * src/app/api/v1/auth/[...all]/route.ts + server `basePath`.
 */
export const authClient = createAuthClient({
  baseURL: `${publicEnv.NEXT_PUBLIC_APP_URL}/api/v1/auth`,
  plugins: [adminClient()],
});

/** Session hook bound to our client (user + session, refetch on focus). */
export const useSession = authClient.useSession;
